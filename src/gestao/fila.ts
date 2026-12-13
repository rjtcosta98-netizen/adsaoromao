import { useCallback, useEffect, useRef, useState } from 'react';
import { prepararFoto, type FotoPreparada } from './fotos';
import { apagarFicheiros, enviarFicheiro, novoId } from './envio';

/**
 * Fila de fotografias a subir: reduz no telemóvel, envia duas de cada vez e
 * guarda o que já correu bem. Ao repetir uma que falhou, não volta a reduzir
 * nem a enviar o que já está no bucket.
 */

export type Fase = 'fila' | 'a-preparar' | 'a-enviar' | 'falhou';

export interface Envio {
  chave: string;
  fase: Fase;
  /** De 0 a 1, só do envio */
  progresso: number;
  erro?: string;
  /** A versão reduzida, para a miniatura enquanto sobe */
  previa?: string;
}

export interface FotoEnviada {
  caminho: string;
  caminhoMini: string | null;
  largura: number;
  altura: number;
}

interface Trabalho {
  ficheiro: File;
  preparada?: FotoPreparada;
  previa?: string;
  base?: string;
  miniFeita: boolean;
  grandeFeita: boolean;
}

const EM_SIMULTANEO = 2;

const extensao = (p: FotoPreparada | undefined) => (p?.grande.blob.type === 'image/png' ? 'png' : 'jpg');

/**
 * `concluir` recebe cada fotografia já no bucket (no álbum, grava a linha);
 * se lançar erro, a fotografia fica como falhada e o Repetir só refaz esse passo.
 */
export function useFilaDeEnvio(
  pasta: string,
  comMini: boolean,
  concluir: (foto: FotoEnviada, chave: string) => Promise<void> | void,
  transparente = false,
) {
  const [itens, setItens] = useState<Envio[]>([]);
  const [vez, setVez] = useState(0);
  const trabalhos = useRef(new Map<string, Trabalho>());
  const ativos = useRef(0);
  // Uma redução de cada vez: duas fotografias de 12 MP abertas juntas esgotam a memória de um telemóvel modesto
  const preparacao = useRef<Promise<unknown>>(Promise.resolve());
  const aoConcluir = useRef(concluir);
  aoConcluir.current = concluir;

  const mudar = useCallback(
    (chave: string, m: Partial<Envio>) => setItens((l) => l.map((i) => (i.chave === chave ? { ...i, ...m } : i))),
    [],
  );

  const correr = useCallback(
    async (chave: string) => {
      const t = trabalhos.current.get(chave);
      if (!t) return;
      try {
        if (!t.preparada) {
          mudar(chave, { fase: 'a-preparar', progresso: 0, erro: undefined });
          const pronta = preparacao.current.then(() => prepararFoto(t.ficheiro, comMini, transparente));
          preparacao.current = pronta.catch(() => undefined);
          t.preparada = await pronta;
          t.previa = URL.createObjectURL((t.preparada.mini ?? t.preparada.grande).blob);
          mudar(chave, { previa: t.previa });
        }
        const { grande, mini } = t.preparada;
        const ext = extensao(t.preparada);
        t.base ??= `${pasta}/${novoId()}`;
        const pesoMini = mini ? mini.blob.size / (mini.blob.size + grande.blob.size) : 0;
        mudar(chave, { fase: 'a-enviar', erro: undefined, progresso: t.grandeFeita ? 1 : t.miniFeita ? pesoMini : 0 });
        if (mini && !t.miniFeita) {
          await enviarFicheiro(`${t.base}-mini.${ext}`, mini.blob, (f) => mudar(chave, { progresso: f * pesoMini }));
          t.miniFeita = true;
        }
        if (!t.grandeFeita) {
          await enviarFicheiro(`${t.base}.${ext}`, grande.blob, (f) => mudar(chave, { progresso: pesoMini + f * (1 - pesoMini) }));
          t.grandeFeita = true;
        }
        await aoConcluir.current(
          { caminho: `${t.base}.${ext}`, caminhoMini: mini ? `${t.base}-mini.${ext}` : null, largura: grande.largura, altura: grande.altura },
          chave,
        );
        trabalhos.current.delete(chave);
        if (t.previa) URL.revokeObjectURL(t.previa);
        setItens((l) => l.filter((i) => i.chave !== chave));
      } catch (e) {
        mudar(chave, { fase: 'falhou', erro: e instanceof Error ? e.message : 'O envio falhou. Carrega em Repetir.' });
      }
    },
    [pasta, comMini, transparente, mudar],
  );

  // Arranca as que estão na fila sempre que há lugar
  useEffect(() => {
    const livres = EM_SIMULTANEO - ativos.current;
    if (livres <= 0) return;
    for (const item of itens.filter((i) => i.fase === 'fila').slice(0, livres)) {
      ativos.current++;
      mudar(item.chave, { fase: 'a-preparar' });
      correr(item.chave).finally(() => {
        ativos.current--;
        setVez((v) => v + 1);
      });
    }
  }, [itens, vez, correr, mudar]);

  /** Junta ficheiros à fila e devolve as chaves, pela ordem escolhida */
  const juntar = useCallback((ficheiros: File[]) => {
    const novos: Envio[] = ficheiros.map((ficheiro) => {
      const chave = novoId();
      trabalhos.current.set(chave, { ficheiro, miniFeita: false, grandeFeita: false });
      return { chave, fase: 'fila', progresso: 0 };
    });
    setItens((l) => [...l, ...novos]);
    return novos.map((n) => n.chave);
  }, []);

  /** Volta a pôr na fila uma (ou todas as) que falharam */
  const repetir = useCallback((chave?: string) => {
    setItens((l) => l.map((i) => (i.fase === 'falhou' && (!chave || i.chave === chave) ? { ...i, fase: 'fila', erro: undefined } : i)));
  }, []);

  /** Desiste de uma que falhou; o que já tinha subido sai do bucket */
  const tirar = useCallback((chave: string) => {
    const t = trabalhos.current.get(chave);
    trabalhos.current.delete(chave);
    setItens((l) => l.filter((i) => i.chave !== chave));
    if (!t) return;
    if (t.previa) URL.revokeObjectURL(t.previa);
    const ext = extensao(t.preparada);
    if (t.base) void apagarFicheiros([t.miniFeita ? `${t.base}-mini.${ext}` : '', t.grandeFeita ? `${t.base}.${ext}` : '']);
  }, []);

  const aTrabalhar = itens.some((i) => i.fase !== 'falhou');

  // Fechar o separador a meio perde as que faltam: o browser pergunta antes
  useEffect(() => {
    if (!aTrabalhar) return;
    const avisar = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, [aTrabalhar]);

  return { itens, juntar, repetir, tirar, aTrabalhar, falhadas: itens.filter((i) => i.fase === 'falhou').length };
}
