/**
 * Endereços da fotografia de grupo. Um nome é public/images/plantel/<nome>.jpg
 * (1600 px) com <nome>-800.jpg; um endereço completo (ou começado por /) vem da
 * gestão e usa-se tal como está, sem versão de 800 px.
 */
export function fontesFotoGrupo(ficheiro: string): { grande: string; pequena: string | null } {
  if (ficheiro.startsWith('/') || ficheiro.startsWith('http')) return { grande: ficheiro, pequena: null };
  return { grande: `/images/plantel/${ficheiro}.jpg`, pequena: `/images/plantel/${ficheiro}-800.jpg` };
}
