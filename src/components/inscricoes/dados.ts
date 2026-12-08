import { epocaDesportiva } from '../../lib/epoca';
import { HORARIO, MORADA } from '../contactos/dados';
import { ESCALOES, type Escalao } from '../equipas/dados';

/* Dados da página de inscrições: ficha QuotaGest, escalões por ano de nascimento e argumentos do clube */

export const QUOTAGEST = 'https://v5.quotagest.pt/app/db/inscricao/d927eb6246b511ef';

export const FOTO_CAPTACOES = 'https://ik.imagekit.io/elementgroup/ADSR/ADSR%20SUB%2010';
export const FOTO_TRAQUINAS = '/images/SUB8/04.jpeg';

export const HORARIO_SECRETARIA = `Seg. a sex., ${HORARIO.semana} · Sáb., ${HORARIO.sabado}`;
export const MORADA_COMPLETA = `${MORADA.rua}, ${MORADA.postal}`;

export interface EscalaoInscricao {
  escalao: Escalao;
  idade: string;
  nascidos: string;
  /** Anos de nascimento por ordem crescente; nos Seniores só o mais recente, que vale pelos anteriores */
  anos: number[];
}

const subN = (e: Escalao) => (e.idade ? Number(e.idade.replace('Sub-', '')) : null);

/**
 * Anos de nascimento de cada escalão na época corrente, do mais novo ao mais velho.
 * Um Sub-N começa em (ano de início da época - N + 1) e acaba onde começa o escalão
 * seguinte; os Seniores são todos os anteriores aos Juniores.
 */
export function escaloesPorIdade(epoca: string = epocaDesportiva()): EscalaoInscricao[] {
  const ano = Number(epoca.slice(0, 4));
  const lista = [...ESCALOES].reverse();
  const inicio = (e: Escalao) => {
    const n = subN(e);
    return n === null ? null : ano - n + 1;
  };

  return lista.map((e, i) => {
    const primeiro = inicio(e);
    const anterior = i > 0 ? inicio(lista[i - 1]) : null;
    const ultimo = anterior === null ? (primeiro ?? ano) + 1 : anterior - 1;
    const nascidos =
      primeiro === null
        ? `${ultimo} ou antes`
        : ultimo - primeiro === 1
          ? `${primeiro} e ${ultimo}`
          : `${primeiro} a ${ultimo}`;
    const anos = primeiro === null ? [ultimo] : Array.from({ length: ultimo - primeiro + 1 }, (_, j) => primeiro + j);
    return { escalao: e, idade: e.idade ?? 'Sénior', nascidos, anos };
  });
}

export const DOCUMENTOS = [
  'Cartão de Cidadão do atleta',
  'Cartão de Cidadão do encarregado de educação',
  'Fotografia tipo passe atualizada',
] as const;

export const RAZOES = [
  'Entidade Formadora Certificada pela FPF, 3 estrelas',
  'Bandeira da Ética do IPDJ',
  'Campo sintético renovado',
  'Acompanhamento técnico especializado',
  'Seguro desportivo incluído',
  'Kit de treino oficial',
] as const;
