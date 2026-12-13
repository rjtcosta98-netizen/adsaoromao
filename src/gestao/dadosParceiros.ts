import { gestao } from './cliente';
import { apagarLinhas, exigir, type Resposta } from './dados';
import { apagarFicheiros } from './envio';
import { ordenarParceiros, type FichaInterna, type Parceiro, type PublicoParceiro } from './parceirosRegras';

/**
 * Parceiros na gestão (gestao_tudo_migration.sql): a parte pública em `parceiros`,
 * contacto, valor e datas do acordo em `parceiros_privado`, que o site nunca lê.
 * Cada função devolve os dados ou lança um Error com a mensagem a mostrar no ecrã.
 */

const PUBLICO = 'id, nome, logo, fundo, sitio, nivel, na_cup, estado, ordem';
const PRIVADO = 'contacto_nome, contacto_telefone, contacto_email, valor, apoio, inicio, fim, notas';
const COLUNAS = `${PUBLICO}, privado:parceiros_privado(${PRIVADO})`;

type Linha = Omit<Parceiro, 'privado'> & { privado: FichaInterna | FichaInterna[] | null };

// A ficha é um para um (a chave dela é o id do parceiro) e vem como objeto; a lista fica por segurança.
// O PostgREST pode devolver o NUMERIC como texto.
function comFicha({ privado, ...p }: Linha): Parceiro {
  const f = Array.isArray(privado) ? (privado[0] ?? null) : privado;
  return { ...p, privado: f && { ...f, valor: f.valor === null ? null : Number(f.valor) } };
}

/** Todos, terminados incluídos, pela ordem do site */
export async function listarParceiros(): Promise<Parceiro[]> {
  const linhas = await exigir(gestao.from('parceiros').select(COLUNAS) as PromiseLike<Resposta<Linha[]>>);
  return ordenarParceiros(linhas.map(comFicha));
}

export async function lerParceiro(id: number): Promise<Parceiro> {
  return comFicha(await exigir(gestao.from('parceiros').select(COLUNAS).eq('id', id).single() as PromiseLike<Resposta<Linha>>));
}

/** Cria (id null) ou atualiza a parte pública e grava a ficha interna; devolve o parceiro como ficou */
export async function guardarParceiro(
  id: number | null,
  publico: PublicoParceiro & { logo: string | null },
  privado: FichaInterna,
): Promise<Parceiro> {
  const tabela = gestao.from('parceiros');
  const consulta = id === null ? tabela.insert(publico) : tabela.update(publico).eq('id', id);
  const linha = await exigir(consulta.select(PUBLICO).single() as PromiseLike<Resposta<Omit<Parceiro, 'privado'>>>);
  try {
    const ficha = await exigir(
      gestao
        .from('parceiros_privado')
        .upsert({ parceiro_id: linha.id, ...privado })
        .select(PRIVADO)
        .single() as PromiseLike<Resposta<FichaInterna>>,
    );
    return comFicha({ ...linha, privado: ficha });
  } catch (e) {
    // Parceiro novo sem ficha: sai, para o Guardar seguinte não criar outro igual
    if (id === null) await gestao.from('parceiros').delete().eq('id', linha.id);
    throw e;
  }
}

export async function apagarParceiro(parceiro: Parceiro): Promise<void> {
  // A ficha interna sai com a linha (ON DELETE CASCADE)
  await apagarLinhas(gestao.from('parceiros').delete().eq('id', parceiro.id).select('id') as PromiseLike<Resposta<{ id: number }[]>>);
  await apagarFicheiros(parceiro.logo ? [parceiro.logo] : []);
}
