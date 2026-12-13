# Gestão completa (ramo gestao-completa)

Pedido: a app de gestão (/adsromaoadmingestao) passa a mostrar e a deixar mudar tudo
o que o site tem, mais uma aba Parceiros com os parceiros atuais e estados.

## Decisões do Ricardo (13/12/2026)
- Âmbito: notícias, loja, galeria (álbuns e vídeos), plantéis e técnicos, clube, ADSR Cup, parceiros.
- Estados dos parceiros: ativo, por renovar, terminado. Ativo e por renovar aparecem no site.
- Ficha interna do parceiro (só gestão): contacto, valor do apoio, datas do acordo, notas.
- Os patrocinadores da Cup entram na mesma lista, marcados como Cup.

## Decisões técnicas
- Base de dados manda; as constantes ficam só de reserva quando o Supabase falha.
- Antes de correr a semente (conteudos vazia), o site junta como hoje: não há perda se o deploy vier antes do SQL.
- Conteúdo estruturado (vídeos, equipas, clube, Cup) numa tabela `conteudos` (chave, dados jsonb),
  editado por um editor genérico com esquemas por chave.
- Parceiros: tabela `parceiros` (pública) + `parceiros_privado` (só gestores).
- Tratamento dos logótipos (TRATADOS) passa a ser pelo ficheiro, não pelo nome.

## Contrato (feito, commit 9ca311e)
- src/lib/reservas.ts: RESERVAS por chave (o que o site mostra hoje) = semente, reserva e ponto de partida do editor.
- src/lib/conteudo.ts: useConteudo() traz conteudos e migrado; useEditavel(chave); urlPublico deixa passar '/...' e http.
- src/lib/juntar.ts (+ teste): base de dados por cima da reserva.

## Agentes em paralelo (sem commits; eu junto e faço commit)
- A: gestao_tudo_migration.sql (rever), scripts/semente/*, gestao_tudo_dados.sql
- B1: conteudo.ts, DataContext, galeria/albuns.ts, loja, NewsDetailPage, patrocinadores/*, EventsSection, Sponsors, cup/Patrocinadores
- B2: vídeos, equipas/*, clube/*, cup/* (menos Patrocinadores), inicio/Galeria, LatestMedia, EscaloesSection, inscricoes
- C: gestao/parceiros.ts, Parceiros.tsx, Parceiro.tsx, FotosItem (pasta), envio.ts (ignorar caminhos fora do bucket)
- D: gestao/conteudos.ts, editor/*, esquemas.ts, Mais.tsx, Conteudo.tsx, Produto «Novidade», textos das listas
- C acabou (dfeb98b): rotas e separador Parceiros ligados; dados em dadosParceiros.ts (nome por causa do Windows).
- Logótipos em PNG transparente (f6a56db). FALTA no SQL, depois do agente A: acrescentar 'image/png' ao allowed_mime_types do bucket conteudo.
- Eu no fim: rotas em GestaoApp.tsx e separadores em ui.tsx (grid de 5), tsc, build, testes, revisão.

## Passos
- [ ] 1. SQL: esquema (gestao_tudo_migration.sql) + gerador da semente (scripts) + gestao_tudo_dados.sql
- [ ] 2. Site lê da base de dados: notícias, loja, álbuns, vídeos, parceiros, equipas, clube, Cup
- [ ] 3. Gestão: aba Parceiros
- [ ] 4. Gestão: editor genérico + aba Mais (vídeos, equipas, clube, Cup)
- [ ] 5. Verificação: tsc, build, testes, revisão

## Comandos
- `./node_modules/.bin/tsc --noEmit -p .` · `npm run build` · `node --test <ficheiro>.test.ts`
