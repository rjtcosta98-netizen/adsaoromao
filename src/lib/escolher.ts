/**
 * A lista que o site mostra (notícias, loja, álbuns). Com a base de dados a mandar (a semente
 * já correu e a consulta correu bem), só as linhas dela: o que a gestão apaga ou esconde sai mesmo
 * do site. Senão, as linhas juntam-se às constantes e um id repetido fica com a constante; se a
 * consulta falhou não há linhas e ficam as constantes, a mesma lista para os useMemo não mudarem.
 * Sem imports: os testes correm isto no Node.
 */
export function escolher<T extends { id: number }>(remotos: T[], constantes: T[], manda: boolean): T[] {
  if (manda) return remotos;
  const novos = remotos.filter((r) => !constantes.some((c) => c.id === r.id));
  return novos.length ? [...novos, ...constantes] : constantes;
}
