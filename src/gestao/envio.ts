import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/supabase';
import { BUCKET } from '@/lib/conteudo';
import { gestao } from './cliente';

/**
 * Envio para o bucket `conteudo`. O pedido é o mesmo do storage-js (FormData com
 * cacheControl e o ficheiro), feito com XMLHttpRequest para haver percentagem:
 * o fetch não diz quanto já subiu.
 */

const SEM_REDE = 'Sem ligação à internet. Quando voltar a rede, carrega em Repetir.';

/** Nome único para o ficheiro; o randomUUID só existe no iOS 15.4 em diante */
export function novoId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function mensagemDoStorage(status: number, resposta: string): string | null {
  let corpo: { statusCode?: string; error?: string; message?: string } = {};
  try {
    corpo = JSON.parse(resposta);
  } catch {
    // Resposta sem JSON (proxy, página de erro): fica só o código HTTP
  }
  const codigo = Number(corpo.statusCode) || status;
  const texto = `${corpo.error ?? ''} ${corpo.message ?? ''}`.toLowerCase();
  // Já tinha subido e a resposta perdeu-se: o ficheiro está lá, igual
  if (codigo === 409 || texto.includes('already exists') || texto.includes('duplicate')) return null;
  if (texto.includes('jwt') || texto.includes('token') || codigo === 401) return 'A sessão terminou. Sai e volta a entrar para continuar.';
  if (codigo === 403 || texto.includes('row-level security') || texto.includes('unauthorized'))
    return 'A tua conta não tem permissão para enviar fotografias. Pede à direção que te dê acesso.';
  if (texto.includes('bucket not found')) return 'O espaço das fotografias ainda não foi criado. A migração da base de dados está por correr.';
  if (codigo === 413 || texto.includes('maximum allowed size') || texto.includes('too large'))
    return 'A fotografia continua grande demais depois de reduzida. Escolhe outra.';
  if (texto.includes('mime')) return 'O formato desta fotografia não é aceite.';
  return `O envio falhou (erro ${codigo}). Carrega em Repetir.`;
}

/** Envia um ficheiro novo; `progresso` recebe de 0 a 1 enquanto sobe */
export async function enviarFicheiro(caminho: string, blob: Blob, progresso?: (fracao: number) => void): Promise<void> {
  const { data } = await gestao.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('A sessão terminou. Sai e volta a entrar para continuar.');

  const corpo = new FormData();
  corpo.append('cacheControl', '31536000');
  corpo.append('', blob);

  await new Promise<void>((ok, falha) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${caminho}`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY);
    xhr.setRequestHeader('x-upsert', 'false');
    // Rede de campo pode ser lenta, mas uma fotografia reduzida não leva dois minutos
    xhr.timeout = 120_000;
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total > 0) progresso?.(e.loaded / e.total);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return ok();
      const erro = mensagemDoStorage(xhr.status, xhr.responseText);
      if (erro) falha(new Error(erro));
      else ok();
    };
    xhr.onerror = () => falha(new Error(SEM_REDE));
    xhr.ontimeout = () => falha(new Error('A rede está muito lenta e o envio parou. Carrega em Repetir.'));
    xhr.send(corpo);
  });
  progresso?.(1);
}

/**
 * Apaga ficheiros que já não estão em uso. Corre depois de a linha sair da base
 * de dados: se falhar, fica um ficheiro órfão no bucket, nunca uma fotografia partida no site.
 */
export async function apagarFicheiros(caminhos: string[]): Promise<void> {
  // '/images/...' do site e endereços completos (os da semente) não estão no bucket
  const validos = caminhos.filter((c) => c && !c.startsWith('/') && !/^https?:\/\//i.test(c));
  if (!validos.length) return;
  try {
    await gestao.storage.from(BUCKET).remove(validos);
  } catch {
    // Sem rede: o ficheiro fica no bucket sem nada a apontar para ele
  }
}
