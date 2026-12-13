import { RESERVAS, juntar, type Chave, type Reservas } from '@/lib/reservas';
import { gestao } from './cliente';
import { exigir, type Resposta } from './dados';

/**
 * Tabela `conteudos` (gestao_tudo_migration.sql): vídeos, plantéis, clube e ADSR Cup,
 * um documento por chave. Grava-se o documento inteiro e só se ninguém o mudou
 * desde que foi lido: duas pessoas a mexer na mesma parte não apagam o trabalho uma da outra.
 */

export const MUDOU_NOUTRO = 'Alguém mudou isto noutro telemóvel. Volta a abrir para veres a versão nova.';

export interface Lido<K extends Chave> {
  dados: Reservas[K];
  /** updated_at da linha; null enquanto a chave não tem linha e o site mostra a reserva */
  lidoEm: string | null;
}

export async function ler<K extends Chave>(chave: K): Promise<Lido<K>> {
  const [linha] = await exigir(
    gestao.from('conteudos').select('dados, updated_at').eq('chave', chave) as PromiseLike<Resposta<{ dados: unknown; updated_at: string }[]>>,
  );
  // Como o site: o que vem da base de dados por cima da reserva
  return linha ? { dados: juntar(RESERVAS[chave], linha.dados), lidoEm: linha.updated_at } : { dados: RESERVAS[chave], lidoEm: null };
}

/** Grava e devolve o novo updated_at, que passa a ser o `lidoEm` da próxima gravação */
export async function guardar(chave: Chave, dados: unknown, lidoEm: string | null): Promise<string> {
  const tabela = gestao.from('conteudos');
  const consulta = lidoEm
    ? tabela.update({ dados }).eq('chave', chave).eq('updated_at', lidoEm).select('updated_at')
    : tabela.insert({ chave, dados }).select('updated_at');
  const linhas = await exigir(
    Promise.resolve(consulta as PromiseLike<Resposta<{ updated_at: string }[]>>).then((r) =>
      // Outro telemóvel criou a linha primeiro: é o mesmo caso que um updated_at que já não bate
      r.error?.code === '23505' ? { data: [], error: null } : r,
    ),
  );
  if (!linhas.length) throw new Error(MUDOU_NOUTRO);
  return linhas[0].updated_at;
}
