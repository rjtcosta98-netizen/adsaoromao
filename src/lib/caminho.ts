/**
 * Ligações que vêm da tabela `conteudos` (escrita por gestores, também fora do editor):
 * só caminhos do site ou âncoras. `javascript:` num <Link> corre ao clicar, e `//` ou `/\`
 * levam a outro sítio.
 */
export const caminhoInterno = (to: string | undefined): string | undefined =>
  to && /^(\/(?![/\\])|#)/.test(to) ? to : undefined;
