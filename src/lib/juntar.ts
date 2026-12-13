/**
 * O valor da base de dados por cima da reserva. Uma lista vem inteira da base de dados;
 * num objeto, o que faltar na base de dados (um campo novo no código) vem da reserva.
 */
export function juntar<T>(reserva: T, dados: unknown): T {
  if (dados === undefined || dados === null) return reserva;
  if (reserva === undefined) return dados as T;
  if (Array.isArray(reserva)) return (Array.isArray(dados) ? dados : reserva) as T;
  if (typeof reserva === 'object' && typeof dados === 'object' && !Array.isArray(dados)) return { ...reserva, ...dados } as T;
  return reserva;
}
