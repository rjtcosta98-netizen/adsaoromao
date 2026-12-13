-- ============================================================
-- Semente: o que o site mostra hoje passa para a base de dados
-- GERADO por scripts/semente/gerar.ts a partir das constantes do código: não se edita à mão.
-- Para o regenerar, na raiz do repositório:
--   ./node_modules/.bin/esbuild scripts/semente/gerar.ts --bundle --platform=node --format=esm --alias:@=./src '--define:import.meta.env={}' --outfile=node_modules/.cache/semente/gerar.mjs --log-level=warning && node node_modules/.cache/semente/gerar.mjs
--
-- Corre no SQL Editor do Supabase DEPOIS de gestao_conteudo_migration.sql e de
-- gestao_tudo_migration.sql. Pode correr mais de uma vez: o que já existe fica como está.
-- Os conteúdos vão em último: com eles na tabela, o site passa a confiar só na base de dados.
--
-- Linhas: noticias 8 · produtos 20 · albuns 20 · album_fotos 431 · parceiros 34 · parceiros_privado 0 · conteudos 17
-- Notícias só com mês (ficam no dia 1):
--   0 · «Lista de Órgãos Sociais 26/28» · «Junho, 2026» -> 2026-06-01
--   1 · «Lista Candidata aos Órgãos Sociais 26/28» · «Maio, 2026» -> 2026-05-01
--   2 · «Convocatória para Assembleia Geral - 29 de Maio de 2026» · «Maio, 2026» -> 2026-05-01
--   3 · «ADSR distinguida novamente como Entidade Formadora Certificada ⭐⭐⭐ pela FPF» · «Maio, 2026» -> 2026-05-01
--   4 · «Atribuição da Bandeira da Ética à Associação Desportiva de São Romão» · «Março, 2026» -> 2026-03-01
--   5 · «Associação Desportiva de São Romão conquista Galardão de Entidade Formadora 3 estrelas, atribuído pela FPF» · «Maio, 2025» -> 2025-05-01
-- Galeria:
--   álbum 17: a capa não estava entre as fotografias e entra como a última (https://ik.imagekit.io/elementgroup/ADSR/649607114_1520282620098047_8821892702949244881_n.jpg)
--   álbum 19: 3 fotografias repetidas no código entram uma vez (caminho é UNIQUE)
-- ============================================================

BEGIN;

-- Dentro de '...' só a aspa se escapa; as barras do JSON chegam ao jsonb como estão
SET LOCAL standard_conforming_strings = on;

-- ── Notícias ─────────────────────────────────────────────────

INSERT INTO noticias (id, titulo, categoria, data, texto, fotos, publicada) OVERRIDING SYSTEM VALUE VALUES
  (0, 'Lista de Órgãos Sociais 26/28', 'CLUBE', '2026-06-01', 'Após verificação de todos os requisitos mencionados com anterioridade, a lista supramencionada cumpre todos os critérios estando pronta para ser publicada nos meios de comunicação digitais do clube (redes sociais e sítio oficial www.adsaoromao.pt).', ARRAY['/images/listafinalorgaos.png', '/images/listafinal.png']::text[], TRUE),
  (1, 'Lista Candidata aos Órgãos Sociais 26/28', 'CLUBE', '2026-05-01', 'Após verificação de todos os requisitos, mencionados com anterioridade, a lista supramencionada cumpre todos os critérios estando pronta para ser publicada nos meios de comunicação digitais do clube (redes sociais e sítio oficial www.adsaoromao.pt).', ARRAY['/images/lista.png', '/images/listacandidata.png']::text[], TRUE),
  (2, 'Convocatória para Assembleia Geral - 29 de Maio de 2026', 'CLUBE', '2026-05-01', 'Os orgãos sociais da Associação Desportiva de São Romão vem por este meio informar,

Nos termos do Artigo 24, dos estatutos da Associação Desportiva de São Romão (ADSR), convoca-se a Assembleia Geral ordinária de sócios para levar a efeito no dia 29/05/26 (sexta-feira) pelas 21h, na sede da instituição situada na Praça de São Pedro, Nº1', ARRAY['/images/convocatoria.png', '/images/conv.png']::text[], TRUE),
  (3, 'ADSR distinguida novamente como Entidade Formadora Certificada ⭐⭐⭐ pela FPF', 'CLUBE', '2026-05-01', 'A Associação Desportiva de São Romão volta a fazer história ao ser distinguida novamente como entidade formadora de ⭐️⭐️⭐️ pela Federação Portuguesa de Futebol.

Um reconhecimento que reflete muito mais do que resultados, celebra o trabalho diário a dedicação incansável dos seus treinadores, atletas, diretores, direção e a paixão que move toda uma comunidade em redor do nosso clube.

Este selo de qualidade é a prova de que com compromisso, união e amor ao clube, continua a construir-se um futuro sólido para o futebol, dentro e fora das quatro linhas.

Muitos parabéns a todos os intervenientes!

Juntos fazemos história! ADSR SEMPRE!', ARRAY['/images/NEWS/formadora3.jpg']::text[], TRUE),
  (4, 'Atribuição da Bandeira da Ética à Associação Desportiva de São Romão', 'CLUBE', '2026-03-01', 'Atribuição da Bandeira da Ética à Associação Desportiva de São Romão reconhecida pelo IPDJ - Instituto Português do Desporto e Juventude, I.P. PNED representa um importante marco no compromisso do clube com os valores do desporto responsável.

Este reconhecimento destaca o trabalho desenvolvido na promoção do respeito, do fair play, da inclusão e da formação cívica dos seus atletas, reforçando o papel do clube como espaço educativo e de desenvolvimento.

Muitos parabéns, bem hajam a todos! 💙💛', ARRAY['/images/NEWS/ADSR1.jpg']::text[], TRUE),
  (5, 'Associação Desportiva de São Romão conquista Galardão de Entidade Formadora 3 estrelas, atribuído pela FPF', 'CLUBE', '2025-05-01', 'A Associação Desportiva de São Romão (ADSR) foi reconhecida como Entidade Formadora 3 Estrelas pela Federação Portuguesa de Futebol (FPF)', ARRAY['https://ik.imagekit.io/elementgroup/ADSR/ADSR%20CERTIFICADO']::text[], TRUE),
  (6, 'ADSR CUP 2026', 'EVENTO', '2026-01-18', 'A ADSR CUP 2026, na sua IV edição, promete voltar a reunir jovens talentos, clubes e famílias num ambiente de competição saudável, paixão pelo futebol e fair-play. O torneio decorrerá nos dias 13 e 14 de junho e 20 e 21 de junho de 2026, no Estádio N. S. Conceição, em São Romão.', ARRAY['https://ik.imagekit.io/elementgroup/ADSR/ADSR%20CUP%202026']::text[], TRUE),
  (7, 'Grandes Mudanças na ADSR', 'RENOVAÇÃO', '2026-01-12', 'As grandes mudanças só são possíveis c/ a colaboração dos nossos associados quando estes põem à disposição materiais, tempo e conhecimento para engrandecer a Associação Desportiva de São Romão. A estes associados um agradecimento especial pelo empenho e dedicação na conclusão de mais este projeto de melhoria estrutural da nossa ADSR. Um grande Bem Hajam! 💙💛💪', ARRAY['https://ik.imagekit.io/elementgroup/ADSR/ADSR%20RENOVACAO']::text[], TRUE)
ON CONFLICT (id) DO NOTHING;

-- ── Loja ─────────────────────────────────────────────────────

INSERT INTO produtos (id, nome, preco, categoria, tamanhos, fotos, visivel, esgotado, novo) OVERRIDING SYSTEM VALUE VALUES
  (1, 'CACHECOL OFICIAL 25/26', NULL, 'OFICIAL', ARRAY['ÚNICO']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/Cachecol%20ADSR']::text[], TRUE, FALSE, TRUE),
  (2, 'SWEATSHIRT ADSR 25/26', NULL, 'OFICIAL', ARRAY['S', 'M', 'L', 'XL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/Sweet%20ADSR']::text[], TRUE, FALSE, TRUE),
  (3, 'SWEATSHIRT ADSR COM SIMBOLO', NULL, 'OFICIAL', ARRAY['S', 'M', 'L', 'XL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/Sweet%20ADSR%20Logo']::text[], TRUE, FALSE, FALSE),
  (4, 'SWEATSHIRT ADSR 25/26 - PRETA', NULL, 'OFICIAL', ARRAY['S', 'M', 'L', 'XL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/Sweet%20ADSR%20(Preta)']::text[], TRUE, FALSE, FALSE),
  (5, 'T-SHIRT ADSR 25/26 - Preta', NULL, 'CASUAL', ARRAY['S', 'M', 'L', 'XL', 'XXL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_this_shirt_without_change_anything_on_it_It_must_be_white_ba-1.jpg']::text[], TRUE, FALSE, FALSE),
  (6, 'T-SHIRT ADSR 25/26 - Rosa', NULL, 'CASUAL', ARRAY['M', 'L', 'XL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/Tshirt%20S%20Romao%20(F)']::text[], TRUE, FALSE, FALSE),
  (7, 'BONÉ ADSR AZUL', NULL, 'ACESSÓRIOS', ARRAY['ÚNICO']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/Chapeu%20Azul.png']::text[], TRUE, FALSE, TRUE),
  (8, 'BONÉ ADSR PRETO', NULL, 'ACESSÓRIOS', ARRAY['ÚNICO']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/Chapeu%20preto.png']::text[], TRUE, FALSE, TRUE),
  (10, 'CHAPÉU ADSR AZUL', NULL, 'ACESSÓRIOS', ARRAY['ÚNICO']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/Bone%20Rosa.png']::text[], TRUE, FALSE, TRUE),
  (11, 'CHAPÉU ADSR PRETO', NULL, 'ACESSÓRIOS', ARRAY['ÚNICO']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/Bone%20Preto.png']::text[], TRUE, FALSE, TRUE),
  (12, 'EQUIPAMENTO OFICIAL ADSR 25/26 - MAGUIR', NULL, 'OFICIAL', ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/equipamento%20maguir.png']::text[], TRUE, FALSE, TRUE),
  (13, 'SWEATSHIRT OFICIAL ADSR 25/26 - AZUL', NULL, 'OFICIAL', ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/Sweet%20ADSR']::text[], TRUE, FALSE, TRUE),
  (14, 'SWEATSHIRT OFICIAL ADSR 25/26 - Amarela', NULL, 'OFICIAL', ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_this_sweet_without_change_anything_on_it_It_must_be_white_ba-1.jpg']::text[], TRUE, FALSE, TRUE),
  (15, 'FATO DE TREINO OFICIAL ADSR 25/26 - AZUL ESCURO', NULL, 'OFICIAL', ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_this_panths_and_jacket_without_change_anything_on_it_It_must-0.jpg']::text[], TRUE, FALSE, TRUE),
  (16, 'CASACO OFICIAL ADSR 25/26 - AZUL ESCURO', NULL, 'OFICIAL', ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_this_jacket_without_change_anything_on_it_It_must_be_white_b-0.jpg']::text[], TRUE, FALSE, TRUE),
  (17, 'POLO OFICIAL ADSR 25/26 - AMARELO', NULL, 'OFICIAL', ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_this_polo_without_change_anything_on_it_It_must_be_white_bac-1.jpg']::text[], TRUE, FALSE, TRUE),
  (18, 'EQUIPAMENTO OFICIAL ADSR 25/26 - SARAIVA PLASTICOS', NULL, 'OFICIAL', ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_that_equipement_withou_change_anything_on_it_It_must_be_whit-1%20(1).jpg']::text[], TRUE, FALSE, TRUE),
  (19, 'EQUIPAMENTO OFICIAL ADSR 25/26', NULL, 'OFICIAL', ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_that_equipement_withou_change_anything_on_it_It_must_be_whit-1.jpg']::text[], TRUE, FALSE, TRUE),
  (20, 'EQUIPAMENTO GR OFICIAL ADSR 25/26', NULL, 'OFICIAL', ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_this_photo_in_correct_dimensions_without_changing_anything_Must_be_100_perc-0.jpg']::text[], TRUE, FALSE, TRUE),
  (21, 'EQUIPAMENTO GR OFICIAL ADSR 25/26 - AZUL', NULL, 'OFICIAL', ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL']::text[], ARRAY['https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_this_photo_in_correct_dimensions_without_changing_anything_Must_be_100_perc-0%20(1).jpg']::text[], TRUE, FALSE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- ── Galeria ──────────────────────────────────────────────────

INSERT INTO albuns (id, titulo, subtitulo, data, escalao, publicado) OVERRIDING SYSTEM VALUE VALUES
  (20, '1ª Liga Futebol CIMA Tavfer - Seniores 26/27 - 1ª Jornada', 'AD São Romão vs UD Os Pinhelenses', '2026-09-27', 'Seniores', TRUE),
  (1, '1/4 TAÇA DE HONRA - Guarda FC vs AD São Romão', '1/4 FINAL TAÇA DE HONRA COMUNILOG 25/26', '2026-05-03', 'Seniores', TRUE),
  (2, 'SUB14 - SC Celoricense vs AD São Romão', '1ª Divisão AFG 25/26', '2026-05-02', 'Sub-14', TRUE),
  (3, 'SENIORES: ADSR VS SC CELORICENSE', 'Campeonato Distrital 2025/26', '2026-04-25', 'Seniores', TRUE),
  (4, 'SUB19: ADSR VS VILA CORTEZ', 'TORNEIO FUTBEOL SUB-19 FDM', '2026-04-25', 'Sub-19', TRUE),
  (5, 'FUT&FUN KIDS: SUB10', 'FUT&FUN KIDS - AFG 2025/26', '2026-04-26', 'Sub-10', TRUE),
  (6, 'Sub10: ADSR VS FORNOS DE ALGODRES', 'Liga Futebol Sub-10 Condente', '2026-04-26', 'Sub-10', TRUE),
  (7, 'SENIORES: ADSR VS FORNOS DE ALGODRES', 'AF Guarda 1ª Divisão 2025/26', '2026-04-19', 'Seniores', TRUE),
  (8, 'FUT&FUN KIDS: TRAQUINAS SUB8', 'ERA GUARDA TRAQUINAS SUB8 - AFG 2025/26', '2026-04-18', 'Sub-8', TRUE),
  (9, 'SUB14: AD SÃO ROMÃO VS NDS GUARDA', 'SUB14 ALLIANZA 1º DIVISÃO', '2026-04-19', 'Sub-14', TRUE),
  (10, 'SENIORES: SP MEDA VS AD SÃO ROMÃO', 'Campeonato Distrital 2025/26', '2026-04-13', 'Seniores', TRUE),
  (11, 'SUB16: ADSR VS NDS GUARDA', 'AF Guarda Juniores B Sub-16 2ª Fase Apuramento de Campeão 2025/2026', '2026-04-11', 'Sub-16', TRUE),
  (12, 'SUB10: ADSR VS SC CELORICENSE', 'LIGA FUTEBOL SUB-10 CONDENTE (13ª JORNADA)', '2026-04-11', 'Sub-10', TRUE),
  (13, 'SUB14: ADSR VS SC SABUGAL', 'SUB-14 ALLIANZ 1ª DIVISÃO (2ª JORNADA)', '2026-04-03', 'Sub-14', TRUE),
  (14, 'SENIORES: ADSR VS VF NAVES', 'TACA DE HONRA COMUNILOG 2025/26', '2026-04-03', 'Seniores', TRUE),
  (15, 'SENIORES: ADSR VS VF NAVES', 'Campeonato Distrital 2025/26', '2026-03-29', 'Seniores', TRUE),
  (16, 'SUB14: ADSR VS ED GOUVEIA', 'SUB-14 ALLIANZ 1ªDIVISÃO', '2026-03-29', 'Sub-14', TRUE),
  (17, 'SENIORES: ADSR VS OS VILANOVENSES', 'Campeonato Distrital 2025/26', '2026-03-08', 'Seniores', TRUE),
  (18, 'SENIORES: ADSR VS GD Foz Coa', 'Campeonato Distrital 2025/26', '2026-03-01', 'Seniores', TRUE),
  (19, 'SENIORES: ADSR VS TRANCOSO', 'Campeonato Distrital 2025/26', '2026-03-15', 'Seniores', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO album_fotos (album_id, caminho, ordem) VALUES
  (20, '/images/JOGOSSENIORES/LIGA2627J1/01.jpg', 0),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/02.jpg', 1),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/03.jpg', 2),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/04.jpg', 3),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/05.jpg', 4),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/06.jpg', 5),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/07.jpg', 6),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/08.jpg', 7),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/09.jpg', 8),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/10.jpg', 9),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/11.jpg', 10),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/12.jpg', 11),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/13.jpg', 12),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/14.jpg', 13),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/15.jpg', 14),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/16.jpg', 15),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/17.jpg', 16),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/18.jpg', 17),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/19.jpg', 18),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/20.jpg', 19),
  (20, '/images/JOGOSSENIORES/LIGA2627J1/21.jpg', 20),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/01.jpg', 0),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/02.jpg', 1),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/03.jpg', 2),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/04.jpg', 3),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/05.jpg', 4),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/06.jpg', 5),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/07.jpg', 6),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/08.jpg', 7),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/09.jpg', 8),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/010.jpg', 9),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/011.jpg', 10),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/012.jpg', 11),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/013.jpg', 12),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/014.jpg', 13),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/015.jpg', 14),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/016.jpg', 15),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/017.jpg', 16),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/018.jpg', 17),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/019.jpg', 18),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/020.jpg', 19),
  (2, '/images/SUB14CELO/01.jpg', 0),
  (2, '/images/SUB14CELO/02.jpg', 1),
  (2, '/images/SUB14CELO/03.jpg', 2),
  (2, '/images/SUB14CELO/04.jpg', 3),
  (2, '/images/SUB14CELO/05.jpg', 4),
  (2, '/images/SUB14CELO/06.jpg', 5),
  (2, '/images/SUB14CELO/07.jpg', 6),
  (2, '/images/SUB14CELO/08.jpg', 7),
  (2, '/images/SUB14CELO/09.jpg', 8),
  (2, '/images/SUB14CELO/010.jpg', 9),
  (2, '/images/SUB14CELO/011.jpg', 10),
  (2, '/images/SUB14CELO/012.jpg', 11),
  (2, '/images/SUB14CELO/013.jpg', 12),
  (2, '/images/SUB14CELO/014.jpg', 13),
  (2, '/images/SUB14CELO/015.jpg', 14),
  (2, '/images/SUB14CELO/016.jpg', 15),
  (2, '/images/SUB14CELO/017.jpg', 16),
  (2, '/images/SUB14CELO/018.jpg', 17),
  (2, '/images/SUB14CELO/019.jpg', 18),
  (2, '/images/SUB14CELO/020.jpg', 19),
  (2, '/images/SUB14CELO/021.jpg', 20),
  (3, '/images/JOGOSSENIORES/CELORICENSE/01.jpg', 0),
  (3, '/images/JOGOSSENIORES/CELORICENSE/02.jpg', 1),
  (3, '/images/JOGOSSENIORES/CELORICENSE/03.jpg', 2),
  (3, '/images/JOGOSSENIORES/CELORICENSE/04.jpg', 3),
  (3, '/images/JOGOSSENIORES/CELORICENSE/05.jpg', 4),
  (3, '/images/JOGOSSENIORES/CELORICENSE/06.jpg', 5),
  (3, '/images/JOGOSSENIORES/CELORICENSE/07.jpg', 6),
  (3, '/images/JOGOSSENIORES/CELORICENSE/08.jpg', 7),
  (3, '/images/JOGOSSENIORES/CELORICENSE/09.jpg', 8),
  (3, '/images/JOGOSSENIORES/CELORICENSE/010.jpg', 9),
  (3, '/images/JOGOSSENIORES/CELORICENSE/011.jpg', 10),
  (3, '/images/JOGOSSENIORES/CELORICENSE/012.jpg', 11),
  (3, '/images/JOGOSSENIORES/CELORICENSE/013.jpg', 12),
  (3, '/images/JOGOSSENIORES/CELORICENSE/014.jpg', 13),
  (3, '/images/JOGOSSENIORES/CELORICENSE/015.jpg', 14),
  (3, '/images/JOGOSSENIORES/CELORICENSE/016.jpg', 15),
  (3, '/images/JOGOSSENIORES/CELORICENSE/017.jpg', 16),
  (3, '/images/JOGOSSENIORES/CELORICENSE/018.jpg', 17),
  (3, '/images/JOGOSSENIORES/CELORICENSE/019.jpg', 18),
  (4, '/images/SUB19/01.jpg', 0),
  (4, '/images/SUB19/02.jpg', 1),
  (4, '/images/SUB19/03.jpg', 2),
  (4, '/images/SUB19/04.jpg', 3),
  (4, '/images/SUB19/05.jpg', 4),
  (4, '/images/SUB19/06.jpg', 5),
  (4, '/images/SUB19/07.jpg', 6),
  (4, '/images/SUB19/08.jpg', 7),
  (4, '/images/SUB19/09.jpg', 8),
  (4, '/images/SUB19/010.jpg', 9),
  (4, '/images/SUB19/011.jpg', 10),
  (4, '/images/SUB19/012.jpg', 11),
  (4, '/images/SUB19/013.jpg', 12),
  (4, '/images/SUB19/014.jpg', 13),
  (4, '/images/SUB19/015.jpg', 14),
  (4, '/images/SUB19/016.jpg', 15),
  (4, '/images/SUB19/017.jpg', 16),
  (4, '/images/SUB19/018.jpg', 17),
  (4, '/images/SUB19/019.jpg', 18),
  (4, '/images/SUB19/020.jpg', 19),
  (5, '/images/SUB10/FUTFUN/01.jpg', 0),
  (5, '/images/SUB10/FUTFUN/02.jpg', 1),
  (5, '/images/SUB10/FUTFUN/03.jpg', 2),
  (5, '/images/SUB10/FUTFUN/04.jpg', 3),
  (5, '/images/SUB10/FUTFUN/05.jpg', 4),
  (5, '/images/SUB10/FUTFUN/06.jpg', 5),
  (5, '/images/SUB10/FUTFUN/07.jpg', 6),
  (5, '/images/SUB10/FUTFUN/08.jpg', 7),
  (5, '/images/SUB10/FUTFUN/09.jpg', 8),
  (5, '/images/SUB10/FUTFUN/010.jpg', 9),
  (5, '/images/SUB10/FUTFUN/011.jpg', 10),
  (5, '/images/SUB10/FUTFUN/012.jpg', 11),
  (5, '/images/SUB10/FUTFUN/013.jpg', 12),
  (5, '/images/SUB10/FUTFUN/014.jpg', 13),
  (5, '/images/SUB10/FUTFUN/015.jpg', 14),
  (5, '/images/SUB10/FUTFUN/016.jpg', 15),
  (5, '/images/SUB10/FUTFUN/017.jpg', 16),
  (5, '/images/SUB10/FUTFUN/018.jpg', 17),
  (5, '/images/SUB10/FUTFUN/019.jpg', 18),
  (5, '/images/SUB10/FUTFUN/020.jpg', 19),
  (6, '/images/SUB10/FORNOS/01.jpg', 0),
  (6, '/images/SUB10/FORNOS/02.jpg', 1),
  (6, '/images/SUB10/FORNOS/03.jpg', 2),
  (6, '/images/SUB10/FORNOS/04.jpg', 3),
  (6, '/images/SUB10/FORNOS/05.jpg', 4),
  (6, '/images/SUB10/FORNOS/06.jpg', 5),
  (6, '/images/SUB10/FORNOS/07.jpg', 6),
  (6, '/images/SUB10/FORNOS/08.jpg', 7),
  (6, '/images/SUB10/FORNOS/09.jpg', 8),
  (6, '/images/SUB10/FORNOS/010.jpg', 9),
  (6, '/images/SUB10/FORNOS/011.jpg', 10),
  (6, '/images/SUB10/FORNOS/012.jpg', 11),
  (6, '/images/SUB10/FORNOS/013.jpg', 12),
  (6, '/images/SUB10/FORNOS/014.jpg', 13),
  (6, '/images/SUB10/FORNOS/015.jpg', 14),
  (6, '/images/SUB10/FORNOS/016.jpg', 15),
  (6, '/images/SUB10/FORNOS/017.jpg', 16),
  (6, '/images/SUB10/FORNOS/018.jpg', 17),
  (6, '/images/SUB10/FORNOS/019.jpg', 18),
  (6, '/images/SUB10/FORNOS/020.jpg', 19),
  (7, '/images/JOGOSSENIORES/FORNOS/01.jpg', 0),
  (7, '/images/JOGOSSENIORES/FORNOS/02.jpg', 1),
  (7, '/images/JOGOSSENIORES/FORNOS/03.jpg', 2),
  (7, '/images/JOGOSSENIORES/FORNOS/04.jpg', 3),
  (7, '/images/JOGOSSENIORES/FORNOS/05.jpg', 4),
  (7, '/images/JOGOSSENIORES/FORNOS/06.jpg', 5),
  (7, '/images/JOGOSSENIORES/FORNOS/CAPA.jpg', 6),
  (7, '/images/JOGOSSENIORES/FORNOS/08.jpg', 7),
  (7, '/images/JOGOSSENIORES/FORNOS/09.jpg', 8),
  (7, '/images/JOGOSSENIORES/FORNOS/010.jpg', 9),
  (7, '/images/JOGOSSENIORES/FORNOS/011.jpg', 10),
  (7, '/images/JOGOSSENIORES/FORNOS/012.jpg', 11),
  (7, '/images/JOGOSSENIORES/FORNOS/013.jpg', 12),
  (7, '/images/JOGOSSENIORES/FORNOS/014.jpg', 13),
  (7, '/images/JOGOSSENIORES/FORNOS/015.jpg', 14),
  (7, '/images/JOGOSSENIORES/FORNOS/016.jpg', 15),
  (7, '/images/JOGOSSENIORES/FORNOS/017.jpg', 16),
  (7, '/images/JOGOSSENIORES/FORNOS/018.jpg', 17),
  (7, '/images/JOGOSSENIORES/FORNOS/019.jpg', 18),
  (7, '/images/JOGOSSENIORES/FORNOS/020.jpg', 19),
  (8, '/images/SUB8/01.jpeg', 0),
  (8, '/images/SUB8/02.jpeg', 1),
  (8, '/images/SUB8/03.jpeg', 2),
  (8, '/images/SUB8/04.jpeg', 3),
  (8, '/images/SUB8/05.jpeg', 4),
  (8, '/images/SUB8/06.jpeg', 5),
  (8, '/images/SUB8/07.jpeg', 6),
  (8, '/images/SUB8/08.jpeg', 7),
  (8, '/images/SUB8/09.jpeg', 8),
  (8, '/images/SUB8/010.jpeg', 9),
  (8, '/images/SUB8/011.jpeg', 10),
  (8, '/images/SUB8/012.jpeg', 11),
  (8, '/images/SUB8/013.jpeg', 12),
  (8, '/images/SUB8/014.jpeg', 13),
  (8, '/images/SUB8/015.jpeg', 14),
  (8, '/images/SUB8/016.jpeg', 15),
  (8, '/images/SUB8/017.jpeg', 16),
  (8, '/images/SUB8/018.jpeg', 17),
  (8, '/images/SUB8/019.jpeg', 18),
  (8, '/images/SUB8/020.jpeg', 19),
  (8, '/images/SUB8/021.jpeg', 20),
  (8, '/images/SUB8/022.jpeg', 21),
  (8, '/images/SUB8/023.jpeg', 22),
  (8, '/images/SUB8/024.jpeg', 23),
  (8, '/images/SUB8/025.jpeg', 24),
  (8, '/images/SUB8/026.jpeg', 25),
  (8, '/images/SUB8/027.jpeg', 26),
  (8, '/images/SUB8/028.jpeg', 27),
  (8, '/images/SUB8/029.jpeg', 28),
  (8, '/images/SUB8/030.jpeg', 29),
  (8, '/images/SUB8/031.jpeg', 30),
  (8, '/images/SUB8/032.jpeg', 31),
  (8, '/images/SUB8/033.jpeg', 32),
  (8, '/images/SUB8/034.jpeg', 33),
  (8, '/images/SUB8/035.jpeg', 34),
  (8, '/images/SUB8/036.jpeg', 35),
  (8, '/images/SUB8/037.jpeg', 36),
  (8, '/images/SUB8/038.jpeg', 37),
  (8, '/images/SUB8/039.jpeg', 38),
  (8, '/images/SUB8/040.jpeg', 39),
  (8, '/images/SUB8/041.jpeg', 40),
  (8, '/images/SUB8/042.jpeg', 41),
  (8, '/images/SUB8/043.jpeg', 42),
  (8, '/images/SUB8/044.jpeg', 43),
  (8, '/images/SUB8/045.jpeg', 44),
  (8, '/images/SUB8/046.jpeg', 45),
  (8, '/images/SUB8/047.jpeg', 46),
  (8, '/images/SUB8/048.jpeg', 47),
  (8, '/images/SUB8/049.jpeg', 48),
  (8, '/images/SUB8/050.jpeg', 49),
  (8, '/images/SUB8/051.jpeg', 50),
  (9, '/images/SUB14/01.jpeg', 0),
  (9, '/images/SUB14/02.jpeg', 1),
  (9, '/images/SUB14/03.jpeg', 2),
  (9, '/images/SUB14/04.jpeg', 3),
  (9, '/images/SUB14/05.jpeg', 4),
  (9, '/images/SUB14/06.jpeg', 5),
  (9, '/images/SUB14/07.jpeg', 6),
  (9, '/images/SUB14/08.jpeg', 7),
  (9, '/images/SUB14/09.jpeg', 8),
  (9, '/images/SUB14/010.jpeg', 9),
  (9, '/images/SUB14/011.jpeg', 10),
  (9, '/images/SUB14/012.jpeg', 11),
  (9, '/images/SUB14/013.jpeg', 12),
  (9, '/images/SUB14/014.jpeg', 13),
  (9, '/images/SUB14/015.jpeg', 14),
  (9, '/images/SUB14/016.jpeg', 15),
  (9, '/images/SUB14/017.jpeg', 16),
  (9, '/images/SUB14/019.jpeg', 17),
  (9, '/images/SUB14/020.jpeg', 18),
  (9, '/images/SUB14/021.jpeg', 19),
  (10, '/images/JOGOSSENIORES/01.jpg', 0),
  (10, '/images/JOGOSSENIORES/02.jpg', 1),
  (10, '/images/JOGOSSENIORES/03.jpg', 2),
  (10, '/images/JOGOSSENIORES/04.jpg', 3),
  (10, '/images/JOGOSSENIORES/05.jpg', 4),
  (10, '/images/JOGOSSENIORES/06.jpg', 5),
  (10, '/images/JOGOSSENIORES/07.jpg', 6),
  (10, '/images/JOGOSSENIORES/08.jpg', 7),
  (10, '/images/JOGOSSENIORES/09.jpg', 8),
  (10, '/images/JOGOSSENIORES/010.jpg', 9),
  (10, '/images/JOGOSSENIORES/011.jpg', 10),
  (10, '/images/JOGOSSENIORES/012.jpg', 11),
  (10, '/images/JOGOSSENIORES/013.jpg', 12),
  (10, '/images/JOGOSSENIORES/014.jpg', 13),
  (10, '/images/JOGOSSENIORES/015.jpg', 14),
  (10, '/images/JOGOSSENIORES/016.jpg', 15),
  (10, '/images/JOGOSSENIORES/017.jpg', 16),
  (10, '/images/JOGOSSENIORES/018.jpg', 17),
  (10, '/images/JOGOSSENIORES/019.jpg', 18),
  (10, '/images/JOGOSSENIORES/020.jpg', 19),
  (11, '/images/JOGOSSUB16/01.jpg', 0),
  (11, '/images/JOGOSSUB16/02.jpg', 1),
  (11, '/images/JOGOSSUB16/03.jpg', 2),
  (11, '/images/JOGOSSUB16/04.jpg', 3),
  (11, '/images/JOGOSSUB16/05.jpg', 4),
  (11, '/images/JOGOSSUB16/06.jpg', 5),
  (11, '/images/JOGOSSUB16/07.jpg', 6),
  (11, '/images/JOGOSSUB16/08.jpg', 7),
  (11, '/images/JOGOSSUB16/09.jpg', 8),
  (11, '/images/JOGOSSUB16/010.jpg', 9),
  (11, '/images/JOGOSSUB16/011.jpg', 10),
  (11, '/images/JOGOSSUB16/012.jpg', 11),
  (11, '/images/JOGOSSUB16/013.jpg', 12),
  (11, '/images/JOGOSSUB16/014.jpg', 13),
  (11, '/images/JOGOSSUB16/015.jpg', 14),
  (11, '/images/JOGOSSUB16/016.jpg', 15),
  (11, '/images/JOGOSSUB16/017.jpg', 16),
  (11, '/images/JOGOSSUB16/018.jpg', 17),
  (11, '/images/JOGOSSUB16/019.jpg', 18),
  (11, '/images/JOGOSSUB16/020.jpg', 19),
  (12, '/images/SUB10/01.jpg', 0),
  (12, '/images/SUB10/02.jpg', 1),
  (12, '/images/SUB10/03.jpg', 2),
  (12, '/images/SUB10/04.jpg', 3),
  (12, '/images/SUB10/05.jpg', 4),
  (12, '/images/SUB10/06.jpg', 5),
  (12, '/images/SUB10/07.jpg', 6),
  (12, '/images/SUB10/08.jpg', 7),
  (12, '/images/SUB10/09.jpg', 8),
  (12, '/images/SUB10/010.jpg', 9),
  (12, '/images/SUB10/011.jpg', 10),
  (12, '/images/SUB10/012.jpg', 11),
  (12, '/images/SUB10/013.jpg', 12),
  (12, '/images/SUB10/014.jpg', 13),
  (12, '/images/SUB10/015.jpg', 14),
  (13, '/images/SUB14SABUGAL/00.jpg', 0),
  (13, '/images/SUB14SABUGAL/01.jpg', 1),
  (13, '/images/SUB14SABUGAL/02.jpg', 2),
  (13, '/images/SUB14SABUGAL/03.jpg', 3),
  (13, '/images/SUB14SABUGAL/04.jpg', 4),
  (13, '/images/SUB14SABUGAL/05.jpg', 5),
  (13, '/images/SUB14SABUGAL/06.jpg', 6),
  (13, '/images/SUB14SABUGAL/07.jpg', 7),
  (13, '/images/SUB14SABUGAL/08.jpg', 8),
  (13, '/images/SUB14SABUGAL/09.jpg', 9),
  (13, '/images/SUB14SABUGAL/010.jpg', 10),
  (13, '/images/SUB14SABUGAL/011.jpg', 11),
  (13, '/images/SUB14SABUGAL/012.jpg', 12),
  (13, '/images/SUB14SABUGAL/013.jpg', 13),
  (13, '/images/SUB14SABUGAL/014.jpg', 14),
  (13, '/images/SUB14SABUGAL/015.jpg', 15),
  (13, '/images/SUB14SABUGAL/016.jpg', 16),
  (13, '/images/SUB14SABUGAL/017.jpg', 17),
  (13, '/images/SUB14SABUGAL/018.jpg', 18),
  (14, '/images/VFNAVESTACA/1.jpg', 0),
  (14, '/images/VFNAVESTACA/2.jpg', 1),
  (14, '/images/VFNAVESTACA/3.jpg', 2),
  (14, '/images/VFNAVESTACA/4.jpg', 3),
  (14, '/images/VFNAVESTACA/5.jpg', 4),
  (14, '/images/VFNAVESTACA/6.jpg', 5),
  (14, '/images/VFNAVESTACA/7.jpg', 6),
  (14, '/images/VFNAVESTACA/8.jpg', 7),
  (14, '/images/VFNAVESTACA/9.jpg', 8),
  (14, '/images/VFNAVESTACA/10.jpg', 9),
  (14, '/images/VFNAVESTACA/11.jpg', 10),
  (14, '/images/VFNAVESTACA/12.jpg', 11),
  (14, '/images/VFNAVESTACA/13.jpg', 12),
  (14, '/images/VFNAVESTACA/14.jpg', 13),
  (14, '/images/VFNAVESTACA/15.jpg', 14),
  (14, '/images/VFNAVESTACA/16.jpg', 15),
  (14, '/images/VFNAVESTACA/17.jpg', 16),
  (14, '/images/VFNAVESTACA/18.jpg', 17),
  (14, '/images/VFNAVESTACA/19.jpg', 18),
  (15, '/images/VFNAVES/1.jpg', 0),
  (15, '/images/VFNAVES/2.jpg', 1),
  (15, '/images/VFNAVES/3.jpg', 2),
  (15, '/images/VFNAVES/4.jpg', 3),
  (15, '/images/VFNAVES/5.jpg', 4),
  (15, '/images/VFNAVES/6.jpg', 5),
  (15, '/images/VFNAVES/7.jpg', 6),
  (15, '/images/VFNAVES/8.jpg', 7),
  (15, '/images/VFNAVES/9.jpg', 8),
  (15, '/images/VFNAVES/10.jpg', 9),
  (15, '/images/VFNAVES/11.jpg', 10),
  (15, '/images/VFNAVES/12.jpg', 11),
  (15, '/images/VFNAVES/13.jpg', 12),
  (15, '/images/VFNAVES/14.jpg', 13),
  (15, '/images/VFNAVES/15.jpg', 14),
  (15, '/images/VFNAVES/16.jpg', 15),
  (15, '/images/VFNAVES/17.jpg', 16),
  (15, '/images/VFNAVES/18.jpg', 17),
  (15, '/images/VFNAVES/19.jpg', 18),
  (15, '/images/VFNAVES/20.jpg', 19),
  (16, '/images/SUB14GOUVEIA/1.jpg', 0),
  (16, '/images/SUB14GOUVEIA/2.jpg', 1),
  (16, '/images/SUB14GOUVEIA/3.jpg', 2),
  (16, '/images/SUB14GOUVEIA/4.jpg', 3),
  (16, '/images/SUB14GOUVEIA/5.jpg', 4),
  (16, '/images/SUB14GOUVEIA/6.jpg', 5),
  (16, '/images/SUB14GOUVEIA/7.jpg', 6),
  (16, '/images/SUB14GOUVEIA/8.jpg', 7),
  (16, '/images/SUB14GOUVEIA/9.jpg', 8),
  (16, '/images/SUB14GOUVEIA/10.jpg', 9),
  (16, '/images/SUB14GOUVEIA/11.jpg', 10),
  (16, '/images/SUB14GOUVEIA/12.jpg', 11),
  (16, '/images/SUB14GOUVEIA/13.jpg', 12),
  (16, '/images/SUB14GOUVEIA/14.jpg', 13),
  (16, '/images/SUB14GOUVEIA/15.jpg', 14),
  (16, '/images/SUB14GOUVEIA/16.jpg', 15),
  (16, '/images/SUB14GOUVEIA/17.jpg', 16),
  (16, '/images/SUB14GOUVEIA/18.jpg', 17),
  (16, '/images/SUB14GOUVEIA/19.jpg', 18),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/1.jpg', 0),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/02.jpg', 1),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/03.jpg', 2),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/04.jpg', 3),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/05.jpg', 4),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/06.jpg', 5),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/07.jpg', 6),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/08.jpg', 7),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/09.jpg', 8),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/10.jpg', 9),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/11.jpg', 10),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/12.jpg', 11),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/13.jpg', 12),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/14.jpg', 13),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/15.jpg', 14),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/16.jpg', 15),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/17.jpg', 16),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/18.jpg', 17),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/19.jpg', 18),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/20.jpg', 19),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/21.jpg', 20),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/22.jpg', 21),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/23.jpg', 22),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/24.jpg', 23),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/25.jpg', 24),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/26.jpg', 25),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/649607114_1520282620098047_8821892702949244881_n.jpg', 26),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/1.jpg', 0),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/2.jpg', 1),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/3.jpg', 2),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/4.jpg', 3),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/5.jpg', 4),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/6.jpg', 5),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/7.jpg', 6),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/8.jpg', 7),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/9.jpg', 8),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/10.jpg', 9),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/11.jpg', 10),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/12.jpg', 11),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/13.jpg', 12),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/14.jpg', 13),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/15.jpg', 14),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/16.jpg', 15),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/17.jpg', 16),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/18.jpg', 17),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/19.jpg', 18),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/20.jpg', 19),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/651231826_1535281081931534_7604635708807627390_n.jpg', 0),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/654129363_1535281078598201_8469047388396412015_n.jpg', 1),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653710692_1535282991931343_2172734458447474330_n.jpg', 2),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653387317_1535281575264818_6615301992811896769_n.jpg', 3),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653043207_1535281545264821_3021540793149656379_n.jpg', 4),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/651161200_1535281568598152_3241965146491060242_n.jpg', 5),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/651765722_1535283015264674_5556667749168433091_n.jpg', 6),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/650797099_1535283065264669_4141141357266645883_n.jpg', 7),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653698448_1535282685264707_2938139612342533587_n.jpg', 8),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/651236246_1535282731931369_2867098979692778043_n.jpg', 9),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653399646_1535282778598031_2569577475205599086_n.jpg', 10),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/651763556_1535281661931476_7399327415813773473_n.jpg', 11),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653370668_1535281551931487_5847939112126442793_n.jpg', 12),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/652227331_1535282908598018_4695423720803672575_n.jpg', 13),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/652384763_1535282745264701_3484532611506314959_n.jpg', 14),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/652909333_1535282885264687_3041691874604131503_n.jpg', 15),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/652329717_1535282725264703_2108209086121545789_n.jpg', 16),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/652897243_1535282931931349_4849728715225646532_n.jpg', 17),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653440820_1535281548598154_8861647900528153290_n.jpg', 18),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/650979999_1535282728598036_899068552873647137_n.jpg', 19)
ON CONFLICT (caminho) DO NOTHING;

-- A capa é a fotografia do próprio álbum com o caminho da capa; uma capa já escolhida fica
UPDATE albuns a
SET capa_id = (SELECT f.id FROM album_fotos f WHERE f.album_id = a.id AND f.caminho = c.capa)
FROM (VALUES
  (20, '/images/JOGOSSENIORES/LIGA2627J1/01.jpg'),
  (1, '/images/JOGOSSENIORES/TACAQUARTOS/09.jpg'),
  (2, '/images/SUB14CELO/03.jpg'),
  (3, '/images/JOGOSSENIORES/CELORICENSE/08.jpg'),
  (4, '/images/SUB19/010.jpg'),
  (5, '/images/SUB10/FUTFUN/012.jpg'),
  (6, '/images/SUB10/FORNOS/07.jpg'),
  (7, '/images/JOGOSSENIORES/FORNOS/CAPA.jpg'),
  (8, '/images/SUB8/04.jpeg'),
  (9, '/images/SUB14/06.jpeg'),
  (10, '/images/JOGOSSENIORES/018.jpg'),
  (11, '/images/JOGOSSUB16/09.jpg'),
  (12, '/images/SUB10/012.jpg'),
  (13, '/images/SUB14SABUGAL/00.jpg'),
  (14, '/images/VFNAVESTACA/17.jpg'),
  (15, '/images/VFNAVES/1.jpg'),
  (16, '/images/SUB14GOUVEIA/1.jpg'),
  (17, 'https://ik.imagekit.io/elementgroup/ADSR/649607114_1520282620098047_8821892702949244881_n.jpg'),
  (18, 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/4.jpg'),
  (19, 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653370668_1535281551931487_5847939112126442793_n.jpg')
) AS c (id, capa)
WHERE a.id = c.id AND a.capa_id IS NULL;

-- ── Parceiros ────────────────────────────────────────────────
-- Sem chave natural: entra quem ainda não houver com o mesmo nome. A ficha interna
-- (parceiros_privado) fica vazia, para a gestão preencher.

INSERT INTO parceiros (nome, logo, fundo, sitio, nivel, na_cup, estado, ordem)
SELECT v.nome, v.logo, v.fundo, v.sitio, v.nivel, v.na_cup, 'ativo', v.ordem
FROM (VALUES
  ('Tavfer', '/images/ADSRCUP/tavfer.png', NULL, NULL, NULL, TRUE, 1),
  ('Tavfer Hotéis', '/images/ADSRCUP/tavfer hoteis.png', NULL, NULL, NULL, TRUE, 2),
  ('Tavfer Vinhos', '/images/ADSRCUP/tavfer vinhos.png', NULL, NULL, NULL, TRUE, 3),
  ('FDM CARTERET, NJ', '/images/patrocinadores/fdm.png', NULL, NULL, 'Parceiro Gold', TRUE, 4),
  ('CDT Equipamentos', '/images/rdt.svg', NULL, 'https://www.cdt-equipamentos.com/', 'Patrocinador Técnico', TRUE, 5),
  ('Alves Bandeira', '/images/patrocinadores/alves-bandeira.png', '#1a3a8c', 'https://www.alvesbandeira.pt/pt/', 'Parceiro Silver', TRUE, 6),
  ('Climahotel', '/images/patrocinadores/climahotel.png', NULL, 'https://climahotel.pt/', 'Parceiro Silver', TRUE, 7),
  ('Element Group - Solutions', '/images/patrocinadores/element-group.png', NULL, 'https://elementgroup.pt', 'Sponsor Principal', TRUE, 8),
  ('Intermarché - São Romão', '/images/patrocinadores/intermarche-sao-romao.png', NULL, NULL, NULL, TRUE, 9),
  ('Garcia & Gouveia - Serralharia Civil', '/images/patrocinadores/garcia-e-gouveia.png', NULL, NULL, NULL, TRUE, 10),
  ('EXPLISEIA - Centro de Explicações', '/images/patrocinadores/expliseia.png', NULL, NULL, NULL, TRUE, 11),
  ('Cabeça da Velha - Restaurante', '/images/patrocinadores/cabeca-da-velha.png', NULL, NULL, NULL, TRUE, 12),
  ('Padeirinhas da Estrela', '/images/patrocinadores/padeirinhas-da-estrela.png', NULL, NULL, NULL, TRUE, 13),
  ('Casa Albuquerque', '/images/patrocinadores/casa-albuquerque.png', NULL, NULL, NULL, TRUE, 14),
  ('Matias Nature', '/images/patrocinadores/matias-nature.png', NULL, NULL, NULL, TRUE, 15),
  ('Mota e Mota - Santa Eulália', '/images/patrocinadores/mota-e-mota.png', NULL, NULL, NULL, TRUE, 16),
  ('Radar da Sorte - Lotarias e Jogos, LDA', '/images/patrocinadores/radar-da-sorte.png', NULL, NULL, NULL, TRUE, 17),
  ('Clínica de Fisioterapia - Daniela Abreu', '/images/patrocinadores/daniela-abreu.png', NULL, NULL, NULL, TRUE, 18),
  ('Ricky - Música e Animação', '/images/patrocinadores/ricky.png', NULL, NULL, NULL, TRUE, 19),
  ('Maquiseia', '/images/patrocinadores/maquiseia.png', NULL, NULL, NULL, TRUE, 20),
  ('Montês Gin', '/images/patrocinadores/montes-gin.png', NULL, NULL, NULL, TRUE, 21),
  ('Beijo gelado', '/images/patrocinadores/beijo-gelado.png', NULL, NULL, NULL, TRUE, 22),
  ('Ricardo Mota Félix - Mecânica Auto', '/images/patrocinadores/ricardo-mota-felix.png', NULL, NULL, NULL, TRUE, 23),
  ('Armando Pereira', '/images/patrocinadores/armando-pereira.png', '#f0f0f0', NULL, NULL, TRUE, 24),
  ('Grupo Martinauto', '/images/patrocinadores/grupo-martinauto.png', '#009ed4', NULL, NULL, TRUE, 25),
  ('VISOR - Estúdios fotógrafos', '/images/patrocinadores/visor.png', NULL, NULL, NULL, TRUE, 26),
  ('A&F, Mediação de Seguros', '/images/patrocinadoresadsrcup/AF.jpeg', '#1e5f87', NULL, NULL, TRUE, 27),
  ('Junta de Freguesia de S. Romão', '/images/patrocinadores/junta-sao-romao.png', NULL, NULL, 'Apoio Local', FALSE, 28),
  ('Município de Seia', '/images/patrocinadores/municipio-seia.png', NULL, NULL, 'Apoio Local', FALSE, 29),
  ('Solar do Mimo', '/images/patrocinadores/solar-do-mimo.png', NULL, NULL, 'Apoio Local', FALSE, 30),
  ('Escola Evaristo Nogueira', '/images/patrocinadores/escola-evaristo-nogueira.png', NULL, NULL, 'Apoio Local', FALSE, 31),
  ('Bombeiros Voluntários São Romão', '/images/patrocinadores/bombeiros-sao-romao.png', NULL, NULL, 'Apoio Local', FALSE, 32),
  ('Agrupamento Escolas de Seia', '/images/patrocinadores/agrupamento-seia.png', NULL, NULL, 'Apoio Local', FALSE, 33),
  ('Jornal Santa Marinha', '/images/patrocinadores/jornal-santa-marinha.png', NULL, 'https://jornalsantamarinha.com/', 'Apoio Local', FALSE, 34)
) AS v (nome, logo, fundo, sitio, nivel, na_cup, ordem)
WHERE NOT EXISTS (SELECT 1 FROM parceiros p WHERE p.nome = v.nome);

-- ── Conteúdos (em último) ────────────────────────────────────

INSERT INTO conteudos (chave, dados) VALUES ('videos', '[{"url":"https://res.cloudinary.com/dwthlkkum/video/upload/v1779380192/AQPbguxDPo89QcudWwo0W0E0MdNE9r44We6BOyGGanu5g5aewy5yQRhAMDwnpkt09zrlqf2o3VvVvm5pk5ldo5o2sDDzO8Hz3cBvG0lu7RqC-Q_oc4tdc.mp4","poster":"https://res.cloudinary.com/dwthlkkum/image/upload/v1779380488/AS_PALAVRAS_DO_MISTER_3_tw2ipe.png","title":"As palavras do Mister Eduardo Marques","subtitle":"SUB-12"},{"url":"https://res.cloudinary.com/dytkvxus2/video/upload/q_auto/f_auto/v1778846432/AQPztBIKRz98rbNgzUbsA8-T6Y8oV3m3VcWTY42cQFRjablkPB_T0cqiji0kSDN5xbbI8lQEhrRUWz5_6WSSSBBJJI3NJa43nNuD_k4azvxKYg_b1weca.mp4","poster":"https://res.cloudinary.com/dwthlkkum/image/upload/v1779378074/AS_PALAVRAS_DO_MISTER_2_foi9f9.png","title":"As palavras do Mister FRIIKIQUE","subtitle":"SUB-8"},{"url":"https://res.cloudinary.com/dytkvxus2/video/upload/q_auto/f_auto/v1778846433/AQOB_V2gQ69utmGXdGp-zzPuFWuxrJIdpwhh0ai9TKbXabFU8rjBZtJybVdVliO0TGquNLTn1g7k8otGCoWj9-hw9eMxoeGeymEQda8_mvglvm.mp4","poster":"https://res.cloudinary.com/dwthlkkum/image/upload/v1779378010/AS_PALAVRAS_DO_MISTER_1_pboksw.png","title":"As palavras do Mister Valter Santos","subtitle":"SUB-10"},{"url":"https://res.cloudinary.com/dytkvxus2/video/upload/q_auto/f_auto/v1778846455/AQNTXLYW-RrZb8PBZw4J63Lmp_92gybyADjinryYNmz4CwMzKKchbGzR36EtzjMrB9j__CMTJ1ntefFPcex78Wzxm8VR02TidArZfPTrgO24og_dorz3p.mp4","poster":"https://res.cloudinary.com/dwthlkkum/image/upload/v1779377810/AS_PALAVRAS_DO_MISTER_cjy1se.png","title":"As palavras do Mister Davide Oliveira","subtitle":"SUB-14"},{"url":"https://res.cloudinary.com/dytkvxus2/video/upload/v1778230435/Flash_Interview_wo8rmw.mp4","poster":"https://res.cloudinary.com/dwthlkkum/image/upload/v1779378554/FLASH_INTERVIEW_cpyr46.png","title":"Flash Interview: Gonçalo Tavares","subtitle":"SUB-16"},{"url":"https://res.cloudinary.com/di8qh6rc0/video/upload/q_auto/f_auto/v1775386390/FDownloader.net-1655148628996808-_1080p_ncpbvm.mp4","poster":"https://res.cloudinary.com/di8qh6rc0/image/upload/q_auto/f_auto/v1775386847/FLASH_INTERVIEW_p4vw82.png","title":"Flash Interview: Mister Davide Oliveira","subtitle":"SUB-14 Allianz 1ª Divisão"},{"url":"https://res.cloudinary.com/dzcwhljmz/video/upload/q_auto/f_auto/v1775296663/ADSR_Flash_Interview_qavcsw.mp4","poster":"https://res.cloudinary.com/di8qh6rc0/image/upload/q_auto/f_auto/v1775298633/FLASH_INTERVIEW_r06owp.png","title":"Flash Interview: Mister Rui Pedro após vitória nos oitavos da Taça","subtitle":"Oitavos Taça"},{"url":"https://res.cloudinary.com/db3y3teyv/video/upload/v1774893509/WhatsApp_Video_2026-03-21_at_23.35.24_mtc54i.mp4","poster":"https://res.cloudinary.com/db3y3teyv/video/upload/so_0,w_800,q_auto,f_jpg/v1774893509/WhatsApp_Video_2026-03-21_at_23.35.24_mtc54i.jpg","title":"Apresentação Website Oficial AD São Romão","subtitle":"Website Oficial"},{"url":"https://res.cloudinary.com/db3y3teyv/video/upload/v1773058821/FDownloader.Net_AQM8YjVeL3RA_YPdMnFh5PqadfRypS8d16sx3hWqnsIBAfEZXChrJNj_FOe4xiCenuF1vq3ZRYwNO6xsLwvFEZgjMuSKLdb2sleNVo-eLpwFaw_720p__HD_n7idaz.mp4","poster":"https://res.cloudinary.com/db3y3teyv/video/upload/so_0,w_800,q_auto,f_jpg/v1773058821/FDownloader.Net_AQM8YjVeL3RA_YPdMnFh5PqadfRypS8d16sx3hWqnsIBAfEZXChrJNj_FOe4xiCenuF1vq3ZRYwNO6xsLwvFEZgjMuSKLdb2sleNVo-eLpwFaw_720p__HD_n7idaz.jpg","title":"Patrocinadores AD São Romão 2025","subtitle":"Patrocinadores"},{"url":"https://res.cloudinary.com/db3y3teyv/video/upload/v1773059307/ADSR_Presi_b5jzsg.mp4","poster":"https://res.cloudinary.com/db3y3teyv/video/upload/so_0,w_800,q_auto,f_jpg/v1773059307/ADSR_Presi_b5jzsg.jpg","title":"Pós-Jogo: Declarações do Presidente","subtitle":"Entrevista"}]'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('melhor_jogador', '{"epoca":"25/26","nome":"Rafael Santos","posicao":"Guarda-redes","imagem":"/images/vencedor.png"}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('clube:geral', '{"fotos":{"historia":"https://ik.imagekit.io/elementgroup/ADSR/historia%20adsr.jpg","equipaAntiga":"https://ik.imagekit.io/elementgroup/ADSR/ADSR%20Equipa%20antiga","sede":"https://ik.imagekit.io/elementgroup/ADSR/SEDE%20ADSR.jpg","trofeus":"https://ik.imagekit.io/elementgroup/ADSR/Trofeus%20ADSR","estadio":"https://ik.imagekit.io/elementgroup/ADSR/Estadio%20ADSR?updatedAt=1772915710461"},"documentario":"https://res.cloudinary.com/db3y3teyv/video/upload/v1773052114/FDownloader.Net_AQOPj2aEXlpqSH_jId16wS05HmZTB1hr360SeKz2Tq8iEfTWq8rGqU3wMg1vA_GBLE4BuR8nmjD-GauoRZ9uI4vzOCnSO4WxR52zfyO7JooL1w_720p__HD_teiilb.mp4","ficha":[{"rotulo":"Fundação","valor":"10 de outubro de 1962"},{"rotulo":"Seniores","valor":"4 títulos distritais da 1.ª Divisão e 5 presenças nacionais"},{"rotulo":"Formação","valor":"10 títulos distritais e 5 presenças nacionais"},{"rotulo":"Atletas no ativo","valor":"Mais de 180"},{"rotulo":"Sócios","valor":"Mais de 469 ativos"}]}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('clube:seniores', '[{"nome":"Década de 1960","titulo":"A fundação","epocas":[{"epoca":"1962","titulo":"Fundação do clube","texto":"A 10 de outubro de 1962 nasce oficialmente a Associação Desportiva de São Romão, iniciando o seu percurso ao serviço do desporto e da comunidade."}]},{"nome":"Década de 1980","titulo":"A primeira era de ouro","epocas":[{"epoca":"1981/82","titulo":"Campeões distritais da 1.ª Divisão","tipo":"titulo","texto":"Conquista do primeiro título máximo a nível distrital, garantindo a subida aos palcos nacionais."},{"epoca":"1982/83","titulo":"Estreia nacional e na Taça","conquistas":[{"tipo":"presenca","texto":"1.ª presença da ADSR nos Campeonatos Nacionais de Seniores."},{"tipo":"presenca","texto":"Estreia na Taça de Portugal, alcançando a 2.ª eliminatória."}]},{"epoca":"1983/84","titulo":"Manutenção do estatuto","conquistas":[{"tipo":"presenca","texto":"2.ª presença consecutiva nos Campeonatos Nacionais."},{"tipo":"presenca","texto":"2.ª presença na Taça de Portugal (eliminados na 1.ª eliminatória)."}]},{"epoca":"1984/85","titulo":"Bicampeões distritais da 1.ª Divisão","tipo":"titulo","texto":"O clube volta a dominar o panorama distrital, carimbando mais um título da 1.ª Divisão."},{"epoca":"1987/88","titulo":"Triplicação do sucesso","tipo":"titulo","texto":"A ADSR sagra-se campeã distrital da 1.ª Divisão pela 3.ª vez na sua história."},{"epoca":"1988/89","titulo":"Campanha histórica na Taça","conquistas":[{"tipo":"presenca","texto":"3.ª presença nos Campeonatos Nacionais."},{"tipo":"presenca","texto":"3.ª presença na Taça de Portugal, atingindo a sua melhor marca de sempre: os 1/16 avos de final. O percurso culminou a 11/01/1989 num jogo histórico frente ao CF Estrela da Amadora."}],"jogo":{"data":"11/01/1989","golosAdsr":0,"adversario":"CF Estrela da Amadora","golosAdversario":3}}]},{"nome":"Década de 1990","titulo":"Regresso aos grandes palcos","epocas":[{"epoca":"1995/96","titulo":"Tetra distrital","tipo":"titulo","texto":"A equipa conquista o seu 4.º título de campeão distrital da 1.ª Divisão."},{"epoca":"1996/97","titulo":"Regresso aos nacionais","tipo":"presenca","texto":"4.ª presença do clube em campeonatos de âmbito nacional."},{"epoca":"1998/99","titulo":"Consolidação e despedida da Taça","conquistas":[{"tipo":"presenca","texto":"5.ª e última presença nos Campeonatos Nacionais."},{"tipo":"presenca","texto":"4.ª presença na Taça de Portugal. A 01/12/1998, numa eliminatória muito disputada na 3.ª eliminatória, a ADSR caiu de pé perante o Famalicão."}],"jogo":{"data":"01/12/1998","golosAdsr":1,"adversario":"FC Famalicão","golosAdversario":2}}]},{"nome":"Década de 2010","titulo":"Novos títulos distritais","epocas":[{"epoca":"2012/13","titulo":"Campeões distritais da 2.ª Divisão","tipo":"titulo","texto":"O clube reconstrói o seu sucesso ao vencer o segundo escalão do distrito."},{"epoca":"2015/16","titulo":"Bis na 2.ª Divisão","tipo":"titulo","texto":"A ADSR repete o feito e sagra-se novamente campeã distrital da 2.ª Divisão."}]}]'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('clube:formacao', '[{"epoca":"2008/09","titulo":"O arranque dos títulos nos Iniciados","conquistas":[{"tipo":"titulo","texto":"Campeão distrital de Iniciados","nota":"Primeiro título registado nesta categoria dentro deste ciclo de ouro."}]},{"epoca":"2009/10","titulo":"A afirmação distrital e estreia nacional","conquistas":[{"tipo":"titulo","texto":"Campeão distrital de Juvenis"},{"tipo":"presenca","texto":"Campeonato Nacional de Iniciados","nota":"1.ª presença histórica na competição nacional deste escalão."}]},{"epoca":"2010/11","titulo":"Domínio nos Infantis e dupla presença nacional","conquistas":[{"tipo":"titulo","texto":"Campeão distrital de Infantis"},{"tipo":"presenca","texto":"Campeonato Nacional de Juvenis","nota":"1.ª presença nacional neste escalão."},{"tipo":"presenca","texto":"Campeonato Nacional de Iniciados","nota":"2.ª presença consecutiva no escalão nacional."}]},{"epoca":"2011/12","titulo":"O ano de ouro da formação","conquistas":[{"tipo":"titulo","texto":"Campeão distrital de Juniores"},{"tipo":"titulo","texto":"Campeão distrital de Iniciados"},{"tipo":"presenca","texto":"Campeonato Nacional de Iniciados","nota":"3.ª presença consecutiva da equipa no escalão nacional."}]},{"epoca":"2012/13","titulo":"Juniores ao mais alto nível e bicampeonato de Iniciados","conquistas":[{"tipo":"titulo","texto":"Campeão distrital de Iniciados (bicampeonato)"},{"tipo":"titulo","texto":"Campeão distrital de Infantis"},{"tipo":"presenca","texto":"Campeonato Nacional de Juniores (2.ª Divisão Nacional)","nota":"Presença marcante da equipa de Sub-19 nos palcos nacionais."}]},{"epoca":"2014/15","titulo":"Mais um trunfo na base","conquistas":[{"tipo":"titulo","texto":"Campeão distrital de Infantis"}]},{"epoca":"2016/17","titulo":"O regresso dos Iniciados ao topo distrital","conquistas":[{"tipo":"titulo","texto":"Campeão distrital de Iniciados"}]},{"epoca":"2022/23","titulo":"O início da ADSR Cup","texto":"Início do maior torneio de formação da Serra da Estrela: a Associação Desportiva de São Romão sonhou com a sua organização e o evento nasceu. Já vai na 5.ª edição (2023, 2024, 2025, 2026 e 2027).","ligacao":{"to":"/adsr-cup","rotulo":"Conhecer a ADSR Cup"}},{"epoca":"2024/25","titulo":"A glória recente","conquistas":[{"tipo":"titulo","texto":"Campeão distrital de Infantis","nota":"O mais recente troféu conquistado para as vitrines do clube."}]}]'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('clube:palmares', '{"seniores":[{"competicao":"Campeonato Distrital da 1.ª Divisão","tipo":"titulo","epocas":[{"epoca":"1981/82"},{"epoca":"1984/85"},{"epoca":"1987/88"},{"epoca":"1995/96"}]},{"competicao":"Campeonato Distrital da 2.ª Divisão","tipo":"titulo","epocas":[{"epoca":"2012/13"},{"epoca":"2015/16"}]},{"competicao":"Campeonatos Nacionais","tipo":"presenca","epocas":[{"epoca":"1982/83"},{"epoca":"1983/84"},{"epoca":"1988/89"},{"epoca":"1996/97"},{"epoca":"1998/99"}]},{"competicao":"Taça de Portugal","tipo":"presenca","epocas":[{"epoca":"1982/83"},{"epoca":"1983/84"},{"epoca":"1988/89","nota":"1/16 avos de final"},{"epoca":"1998/99"}]}],"formacao":[{"escalao":"Juniores","titulos":[{"epoca":"2011/12"}],"nacionais":[{"epoca":"2012/13","nota":"2.ª Divisão"}]},{"escalao":"Juvenis","titulos":[{"epoca":"2009/10"}],"nacionais":[{"epoca":"2010/11"}]},{"escalao":"Iniciados","titulos":[{"epoca":"2008/09"},{"epoca":"2011/12"},{"epoca":"2012/13"},{"epoca":"2016/17"}],"nacionais":[{"epoca":"2009/10"},{"epoca":"2010/11"},{"epoca":"2011/12"}]},{"escalao":"Infantis","titulos":[{"epoca":"2010/11"},{"epoca":"2012/13"},{"epoca":"2014/15"},{"epoca":"2024/25"}],"nacionais":[]}]}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('clube:orgaos', '{"mandato":"2026/2028","presidente":{"cargo":"Presidente da Direção","nome":"Rafael Eduardo Marques Figueiredo","socio":"69"},"orgaos":[{"nome":"Direção","funcao":"Gestão executiva e administração do clube","membros":[{"cargo":"Vice-presidente","nome":"Luís Manuel Mendes Silva","socio":"24"},{"cargo":"1.º secretário","nome":"Ana Piedade Pereira Martins","socio":"159"},{"cargo":"2.º secretário","nome":"Pedro Nuno Veloso Loureiro","socio":"89"},{"cargo":"Tesoureiro","nome":"Manuel António Silva Martins","socio":"51"},{"cargo":"1.º vogal","nome":"João Carlos Silva Martins","socio":"63"},{"cargo":"2.º vogal","nome":"José António Martins da Costa","socio":"43"},{"cargo":"3.º vogal","nome":"Carlos Jorge Pinheiro Carvalho","socio":"120"},{"cargo":"4.º vogal","nome":"Nuno Tiago Santos Freitas","socio":"218"},{"cargo":"5.º vogal","nome":"Carlos Alberto Matias da Silva","socio":"138"},{"cargo":"6.º vogal","nome":"Ivo Ricardo Moura Cosme","socio":"81"},{"cargo":"7.º vogal","nome":"António Manuel Ribeiro dos Santos","socio":"95"}]},{"nome":"Mesa da Assembleia Geral","funcao":"Órgão deliberativo supremo","membros":[{"cargo":"Presidente","nome":"Duarte José Draque Marvanejo","socio":"106"},{"cargo":"1.º secretário","nome":"Daniel Marques Valentim","socio":"71"},{"cargo":"2.º secretário","nome":"Sílvia Alexandra Almeida Abreu Saraiva","socio":"460"}]},{"nome":"Conselho Fiscal","funcao":"Fiscalização e rigor financeiro","membros":[{"cargo":"Presidente","nome":"Jason Silva","socio":"216"},{"cargo":"Secretário","nome":"Márcio Rafael Correia Brito","socio":"92"},{"cargo":"Relator","nome":"Sérgio Paulo Martins Saraiva","socio":"217"}]}]}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('cup:2027', '{"dias":[{"grupo":"Feriado","dias":[{"semana":"Qui","dia":10}]},{"grupo":"Fim de semana","dias":[{"semana":"Sáb","dia":12},{"semana":"Dom","dia":13}]},{"grupo":"Fim de semana","dias":[{"semana":"Sáb","dia":19},{"semana":"Dom","dia":20}]}],"datas":"10, 12 e 13, 19 e 20 de junho de 2027","inicio":"2027-06-10T00:00:00+01:00","fim":"2027-06-21T00:00:00+01:00","cartaz":{"original":"/images/adsr-cup/cartaz-2027.jpg","webp800":"/images/adsr-cup/cartaz-2027-800.webp","webp1600":"/images/adsr-cup/cartaz-2027-1600.webp"},"mascote":"/images/adsr-cup/mascote.webp"}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('cup:2026', '{"noticia":{"to":"/noticias/6"},"padrinho":{"capa":"/images/TACA/tomas-silva-padrinho.jpg","video":"https://res.cloudinary.com/db3y3teyv/video/upload/v1779829309/AQOFtywr8q-Xf38UBu3YxGzXKM4jamH8CRL5T2OU8chTX8YoCNkV2fkcICN5ab6h286AjHIz58cYFBk45kK4ErAp5KfZ1WgvKex7xdXCiS1Ijw_ke3g3e.mp4"},"premiados":[{"titulo":"Campeões Sub-12","foto":"/images/ADSRCUP/sub12campeos.jpg","alt":"A equipa campeã do Sub-12 a erguer a taça atrás do cartaz «Vencedores A.D.S.R. Cup 2026»"},{"titulo":"MVP Sub-12","foto":"/images/ADSRCUP/sub12mvp.jpg","alt":"Entrega do prémio de melhor jogador do Sub-12"},{"titulo":"Melhor marcador Sub-12","foto":"/images/ADSRCUP/sub12melhormarcador.jpg","alt":"Entrega do prémio de melhor marcador do Sub-12"},{"titulo":"Melhores guarda-redes Sub-12","foto":"/images/ADSRCUP/sub12melhoresgr.jpg","alt":"Entrega do prémio de melhores guarda-redes do Sub-12"}]}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('cup:clubes', '{"clubes":[{"chave":"adsr","nome":"AD São Romão","logo":"https://cdn-img.staticzz.com/img/logos/equipas/8062_imgbank.png"},{"chave":"benfica","nome":"SL Benfica","logo":"/images/slbenfica.jpg"},{"chave":"sporting","nome":"Sporting CP Ribeira de Frades","logo":null},{"chave":"dragonForce","nome":"Dragon Force","logo":"https://cdn-img.staticzz.com/img/logos/equipas/46413_imgbank.png"},{"chave":"academicoViseu","nome":"Académico de Viseu","logo":"https://cdn-img.staticzz.com/img/logos/equipas/2181_imgbank_1762193325.png"},{"chave":"tondela","nome":"CD Tondela","logo":"https://cdn-img.staticzz.com/img/logos/equipas/4336_imgbank_1682585219.png"},{"chave":"casteloBranco","nome":"Desportivo de Castelo Branco","logo":"https://cdn-img.staticzz.com/img/logos/equipas/10049_imgbank.png"},{"chave":"portalegre","nome":"Estrela Portalegre","logo":"https://cdn-img.staticzz.com/img/logos/equipas/5683_imgbank.png"},{"chave":"vildemoinhos","nome":"Lusitano Vildemoinhos","logo":"https://cdn-img.staticzz.com/img/logos/equipas/6304_imgbank.png"},{"chave":"celoricense","nome":"SC Celoricense","logo":"https://cdn-img.staticzz.com/img/logos/equipas/11074_imgbank.png"},{"chave":"seia","nome":"Seia FC","logo":"https://cdn-img.staticzz.com/img/logos/equipas/16479_imgbank.png"},{"chave":"sabugal","nome":"SC Sabugal","logo":"https://cdn-img.staticzz.com/img/logos/equipas/6836_imgbank.png"},{"chave":"montemorense","nome":"AC Montemorense","logo":"https://cdn-img.staticzz.com/img/logos/equipas/50689_imgbank_1765900018.png"},{"chave":"oliveira","nome":"FC Oliveira do Hospital","logo":"/images/team-logos/oliveira-hospital.png"},{"chave":"aguiar","nome":"Aguiar da Beira","logo":"https://cdn-img.staticzz.com/img/logos/equipas/3546_imgbank_1791364438.png"},{"chave":"naves","nome":"VF Naves","logo":"/images/VFNAVES.png"},{"chave":"repesenses","nome":"FC Repesenses","logo":"https://cdn-img.staticzz.com/img/logos/equipas/8116_imgbank.png"},{"chave":"tabuense","nome":"GD Tabuense","logo":"https://cdn-img.staticzz.com/img/logos/equipas/89/6489_logo_tabuense_20260429105342.png"},{"chave":"nelas","nome":"SL Nelas","logo":"https://cdn-img.staticzz.com/img/logos/equipas/4319_imgbank_1703071681.png"},{"chave":"adoj","nome":"ADOJ Conquistadores","logo":"https://cdn-img.staticzz.com/img/logos/equipas/43/266443_logo_ad_conquistadores.png"},{"chave":"ranhados","nome":"FC Ranhados","logo":"https://cdn-img.staticzz.com/img/logos/equipas/47/11047_logo_ranhados_20260219163400.png"},{"chave":"asdreq","nome":"Asdreq Escolinhas","logo":"https://cdn-img.staticzz.com/img/logos/equipas/64163_imgbank_1715011586.png"},{"chave":"academia5fs","nome":"Academia 5 F''S","logo":"https://cdn-img.staticzz.com/img/logos/equipas/89/366589_logo_acr_sao_domingos_20251031083010.jpg"},{"chave":"silvares","nome":"GDC Silvares","logo":null}],"escaloes":[{"id":"sub8","nome":"Sub-8","equipas":[{"clube":"adsr","sufixo":"A"},{"clube":"benfica"},{"clube":"sabugal"},{"clube":"oliveira"},{"clube":"aguiar"},{"clube":"adsr","sufixo":"B"},{"clube":"dragonForce"},{"clube":"casteloBranco"},{"clube":"academia5fs"},{"clube":"nelas"}]},{"id":"sub10","nome":"Sub-10","equipas":[{"clube":"adsr","sufixo":"A"},{"clube":"casteloBranco","sufixo":"A"},{"clube":"seia"},{"clube":"montemorense"},{"clube":"vildemoinhos"},{"clube":"tondela"},{"clube":"adsr","sufixo":"B"},{"clube":"casteloBranco","sufixo":"B"},{"clube":"academia5fs"},{"clube":"portalegre"},{"clube":"sabugal"},{"clube":"academicoViseu"}]},{"id":"sub12","nome":"Sub-12","equipas":[{"clube":"montemorense"},{"clube":"adsr"},{"clube":"celoricense"},{"clube":"sporting"},{"clube":"seia","sufixo":"A"},{"clube":"seia","sufixo":"B"},{"clube":"naves"},{"clube":"aguiar"},{"clube":"repesenses"},{"clube":"tabuense"}]},{"id":"sub14","nome":"Sub-14","equipas":[{"clube":"celoricense"},{"clube":"adsr","sufixo":"A"},{"clube":"adsr","sufixo":"B"},{"clube":"adoj"},{"clube":"vildemoinhos"},{"clube":"ranhados"},{"clube":"asdreq"},{"clube":"montemorense"}]},{"id":"sub16","nome":"Sub-16","equipas":[{"clube":"adsr"},{"clube":"benfica","nome":"SL Benfica - EF Coimbra"},{"clube":"asdreq"},{"clube":"repesenses","sufixo":"A"},{"clube":"repesenses","sufixo":"B"},{"clube":"silvares"}]}]}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('equipa:seniores', '{"secoes":[{"title":"Equipa Técnica","members":[{"id":1,"name":"Rui Fernandes","role":"Treinador","image":"/images/SENIORES2627/ruifernandes.jpeg"},{"id":2,"name":"Tiago Jesus","role":"Treinador Adjunto","image":"/images/SENIORES2627/tiagojesus.jpeg"},{"id":3,"name":"Nelson Rebelo","role":"Analista & Tr. GR","image":"/images/SENIORES2627/nelsonrebelo.jpeg"},{"id":4,"name":"Luís Silva","role":"","image":"/images/SENIORES2627/luissilva.jpeg"},{"id":5,"name":"Hélio Vaz","role":"Fisioterapeuta","image":"/images/SENIORES2627/799645639_3592350407601006_969885448471897405_n.jpeg"}]},{"title":"Guarda-Redes","members":[{"id":10,"name":"Rafael Santos","role":"Guarda-Redes","image":"/images/SENIORES2627/rafaelsantos.jpeg"},{"id":11,"name":"Duarte Cabral","role":"Guarda-Redes","image":"/images/SENIORES2627/duartecabral.jpeg"}]},{"title":"Defesas","members":[{"id":20,"name":"Friikique","role":"Defesa Central","image":"/images/SENIORES2627/friikique.jpeg"},{"id":21,"name":"Afonso Clara","role":"Defesa Lateral","image":"/images/SENIORES2627/afonsoclara.jpeg"},{"id":22,"name":"Miguel Brito","role":"Defesa Lateral","image":"/images/SENIORES2627/miguelbrito.jpeg"},{"id":23,"name":"João Costa","role":"Defesa Lateral","image":"/images/SENIORES2627/joaocosta.jpeg"},{"id":24,"name":"Bernardo Miranda","role":"Defesa Central","image":"/images/SENIORES2627/bernardomiranda.jpeg"},{"id":25,"name":"João Freire","role":"Defesa Central","image":"/images/SENIORES2627/joaofreire.png"},{"id":26,"name":"Miguel Figueiredo","role":"Defesa","image":"/images/SENIORES2627/WhatsApp Image 2026-09-24 at 08.04.58.jpeg"},{"id":27,"name":"Albano Ferrão","role":"Defesa","image":"/images/SENIORES2627/WhatsApp Image 2026-09-24 at 08.04.58 (1).jpeg"}]},{"title":"Médios","members":[{"id":30,"name":"Gabriel Cruz","role":"","image":"/images/SENIORES2627/gabrielcruz.jpeg"},{"id":31,"name":"João Marques","role":"","image":"/images/SENIORES2627/joaomarques.jpeg"},{"id":32,"name":"Mário Nunes","role":"","image":"/images/SENIORES2627/marionunes.jpeg"},{"id":33,"name":"Luís Martins","role":"","image":"/images/SENIORES2627/luismartiins.jpeg"},{"id":34,"name":"Paulo Jorge","role":"","image":"/images/SENIORES2627/paulojorge.jpeg"},{"id":35,"name":"Pedro Sousa","role":"","image":"/images/SENIORES2627/pedrosousa.jpg"}]},{"title":"Avançados","members":[{"id":40,"name":"Adérito Peres","role":"","image":"/images/SENIORES2627/aderitoperes.jpeg"},{"id":41,"name":"Sandro Gomes","role":"","image":"/images/SENIORES2627/WhatsApp Image 2026-09-24 at 08.04.58 (2).jpeg"},{"id":42,"name":"Miguel Simões","role":"","image":"/images/SENIORES2627/WhatsApp Image 2026-09-24 at 08.05.42.jpeg"}]},{"title":"Novas Contratações","members":[{"id":50,"name":"Dinis Silva","role":"","image":"/images/SENIORES2627/dinissilva.jpeg"},{"id":51,"name":"Eduardo Trigo","role":"","image":"/images/SENIORES2627/eduardotrigo.jpeg"},{"id":52,"name":"Iuri Marques","role":"","image":"/images/SENIORES2627/iurimarques.jpeg"},{"id":53,"name":"Lucas Lima","role":"","image":"/images/SENIORES2627/lucaslima.jpeg"},{"id":54,"name":"Luís Valladares","role":"","image":"/images/SENIORES2627/luisvalladares.jpeg"},{"id":55,"name":"Martim Garcia","role":"","image":"/images/SENIORES2627/martimgarcia.jpeg"},{"id":56,"name":"Miguel Santos","role":"","image":"/images/SENIORES2627/miguelsantos.jpeg"},{"id":57,"name":"Tomás Borges","role":"","image":"/images/SENIORES2627/tomasborges.jpeg"},{"id":58,"name":"Cristóvão Simão","role":"","image":"/images/SENIORES2627/cristovaosimao.jpeg"}]}],"trofeus":[{"titulo":"Campeão Distrital 1ª Divisão","vezes":4,"epocas":["1981/82","1987/88","1995/96","1997/98"]},{"titulo":"Presenças no Campeonato Nacional","vezes":5,"epocas":["1982/83","1983/84","1988/89","1996/97","1998/99"]},{"titulo":"Presenças na Taça de Portugal","vezes":4,"epocas":["1982/83","1983/84","1988/89 (1/16)","1998/99"]},{"titulo":"Campeão Distrital 2ª Divisão","vezes":2,"epocas":["2012/13","2015/16"]}],"foto":{"ficheiro":"seniores","altura":1066,"foco":"68%"}}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('equipa:juniores-u19', '{"secoes":[{"title":"Equipa Técnica","members":[{"id":101,"name":"José Carlos Garcia","role":"Treinador Principal","image":"/images/sub19-26_27/josecarlosgarcia.jpeg"}]},{"title":"Plantel 26/27","members":[{"id":111,"name":"Juniores Sub-19 26/27","role":"","image":"/images/sub19-26_27/1.jpeg","isPromoCard":true},{"id":112,"name":"Juniores Sub-19 26/27","role":"","image":"/images/sub19-26_27/2.jpeg","isPromoCard":true},{"id":113,"name":"Juniores Sub-19 26/27","role":"","image":"/images/sub19-26_27/3.jpeg","isPromoCard":true},{"id":114,"name":"Juniores Sub-19 26/27","role":"","image":"/images/sub19-26_27/4.jpeg","isPromoCard":true},{"id":115,"name":"Juniores Sub-19 26/27","role":"","image":"/images/sub19-26_27/5.jpeg","isPromoCard":true},{"id":116,"name":"Juniores Sub-19 26/27","role":"","image":"/images/sub19-26_27/6.jpeg","isPromoCard":true},{"id":117,"name":"Juniores Sub-19 26/27","role":"","image":"/images/sub19-26_27/7.jpeg","isPromoCard":true},{"id":118,"name":"Juniores Sub-19 26/27","role":"","image":"/images/sub19-26_27/8.jpeg","isPromoCard":true}]}],"trofeus":[],"foto":{"ficheiro":"sub19","altura":1066,"foco":"74%"}}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('equipa:juvenis-u16', '{"secoes":[{"title":"Equipa Técnica","members":[{"id":300,"name":"Gonçalo Tavares","role":"Treinador Principal","image":"/images/sub162627/773881956_1331024242139261_4046581083557434890_n.jpeg"}]},{"title":"Plantel 26/27","members":[{"id":310,"name":"Juvenis Sub-16 26/27","role":"","image":"/images/sub162627/792235763_2347551832682412_6554701914244230165_n.jpeg","isPromoCard":true},{"id":301,"name":"Juvenis Sub-16 26/27","role":"","image":"/images/sub162627/798743024_1561862721701267_9198059538531093102_n.jpeg","isPromoCard":true},{"id":302,"name":"Juvenis Sub-16 26/27","role":"","image":"/images/sub162627/799264516_1077922645173786_6140805007784243922_n.jpeg","isPromoCard":true},{"id":303,"name":"Juvenis Sub-16 26/27","role":"","image":"/images/sub162627/801326649_1076975411858429_7701152713922892275_n.jpeg","isPromoCard":true},{"id":304,"name":"Juvenis Sub-16 26/27","role":"","image":"/images/sub162627/801439514_2633866043715161_615102906896838304_n.jpeg","isPromoCard":true},{"id":305,"name":"Juvenis Sub-16 26/27","role":"","image":"/images/sub162627/801641675_1395051399457026_7976913040322895650_n.jpeg","isPromoCard":true},{"id":306,"name":"Juvenis Sub-16 26/27","role":"","image":"/images/sub162627/801786043_1630168642112112_2811122261701840495_n.jpeg","isPromoCard":true},{"id":307,"name":"Juvenis Sub-16 26/27","role":"","image":"/images/sub162627/801869950_2429956960863564_7042394536564891760_n.jpeg","isPromoCard":true},{"id":308,"name":"Juvenis Sub-16 26/27","role":"","image":"/images/sub162627/801885398_1072516322161777_8318828921606603782_n.jpeg","isPromoCard":true},{"id":309,"name":"Juvenis Sub-16 26/27","role":"","image":"/images/sub162627/802002774_2604496500011500_2412020513568870212_n.jpeg","isPromoCard":true}]}],"trofeus":[{"titulo":"Campeão Distrital de Juvenis","vezes":1,"epocas":["2009/10"],"nota":"AF Guarda"}],"foto":{"ficheiro":"sub16","altura":1043,"foco":"58%"}}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('equipa:iniciados-u14', '{"secoes":[{"title":"Equipa Técnica","members":[{"id":400,"name":"Davide Oliveira","role":"Treinador Principal","image":"/images/sub142627/785214466_857452930666471_4458435807174082770_n.jpeg"},{"id":399,"name":"Daniel Valentim","role":"Coordenador Formação","image":"/images/sub142627/783286633_1050927470892921_7702595104563905258_n.jpeg"}]},{"title":"Plantel 26/27","members":[{"id":401,"name":"Iniciados Sub-14 26/27","role":"","image":"/images/sub142627/800826384_1442943957702597_1176998413977460124_n.jpeg","isPromoCard":true},{"id":402,"name":"Iniciados Sub-14 26/27","role":"","image":"/images/sub142627/803076817_1555587575890706_8814074333547788401_n.jpeg","isPromoCard":true},{"id":403,"name":"Iniciados Sub-14 26/27","role":"","image":"/images/sub142627/803324140_1622649746240633_5131862375171705474_n.jpeg","isPromoCard":true},{"id":404,"name":"Iniciados Sub-14 26/27","role":"","image":"/images/sub142627/803369079_1005154535919313_552148029863808575_n.jpeg","isPromoCard":true},{"id":405,"name":"Iniciados Sub-14 26/27","role":"","image":"/images/sub142627/804959176_1636277477881998_5063334653687251928_n.jpeg","isPromoCard":true},{"id":406,"name":"Iniciados Sub-14 26/27","role":"","image":"/images/sub142627/805027948_1640739520961179_7493590057977166564_n.jpeg","isPromoCard":true},{"id":407,"name":"Iniciados Sub-14 26/27","role":"","image":"/images/sub142627/805747852_1417340510329508_3708961386539522130_n.jpeg","isPromoCard":true},{"id":408,"name":"Iniciados Sub-14 26/27","role":"","image":"/images/sub142627/805784503_1620688769396804_1468892467861411582_n.jpeg","isPromoCard":true},{"id":409,"name":"Iniciados Sub-14 26/27","role":"","image":"/images/sub142627/805784513_1417168560379366_25159218673126600_n.jpeg","isPromoCard":true},{"id":410,"name":"Iniciados Sub-14 26/27","role":"","image":"/images/sub142627/805900300_2762850990778571_749212273482854701_n.jpeg","isPromoCard":true}]}],"trofeus":[],"foto":{"ficheiro":"sub14","altura":1053,"foco":"75%"}}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('equipa:infantis-u12', '{"secoes":[{"title":"Equipa Técnica","members":[{"id":500,"name":"Eduardo Marques","role":"Treinador Principal","image":"/images/sub12/774350245_1048250111450787_1451430451308406354_n.jpeg"}]},{"title":"Plantel 26/27","members":[{"id":501,"name":"Infantis Sub-12 26/27","role":"","image":"/images/sub12/800483002_979871121805632_7098857492713410986_n.jpeg","isPromoCard":true},{"id":502,"name":"Infantis Sub-12 26/27","role":"","image":"/images/sub12/808469491_4556604924591910_3961555560244605812_n.jpeg","isPromoCard":true},{"id":503,"name":"Infantis Sub-12 26/27","role":"","image":"/images/sub12/808661766_2895458190831780_6908622402836153853_n.jpeg","isPromoCard":true},{"id":504,"name":"Infantis Sub-12 26/27","role":"","image":"/images/sub12/808786972_1115896360871867_8868479475074918478_n.jpeg","isPromoCard":true},{"id":505,"name":"Infantis Sub-12 26/27","role":"","image":"/images/sub12/809107193_1978014242908689_5268907267150673487_n.jpeg","isPromoCard":true},{"id":506,"name":"Infantis Sub-12 26/27","role":"","image":"/images/sub12/809168010_2889746744744714_3419125033322112936_n.jpeg","isPromoCard":true},{"id":507,"name":"Infantis Sub-12 26/27","role":"","image":"/images/sub12/809602415_28909408938656496_577627912918759107_n.jpeg","isPromoCard":true},{"id":508,"name":"Infantis Sub-12 26/27","role":"","image":"/images/sub12/809616458_1402983957943407_9203720901468580872_n.jpeg","isPromoCard":true},{"id":509,"name":"Infantis Sub-12 26/27","role":"","image":"/images/sub12/809645774_937072798950142_7844373352138786411_n.jpeg","isPromoCard":true},{"id":510,"name":"Infantis Sub-12 26/27","role":"","image":"/images/sub12/809655985_1609090997609854_4196651765826622279_n.jpeg","isPromoCard":true},{"id":511,"name":"Infantis Sub-12 26/27","role":"","image":"/images/sub12/809730107_1335264735134303_5364493303132242306_n.jpeg","isPromoCard":true},{"id":512,"name":"Infantis Sub-12 26/27","role":"","image":"/images/sub12/810051771_1076874718039600_6620992516853699384_n.jpeg","isPromoCard":true}]}],"trofeus":[{"titulo":"Campeão Distrital de Infantis","vezes":4,"epocas":["2010/11","2012/13","2014/15","2024/25"]}],"foto":{"ficheiro":"sub12","altura":1066,"foco":"66%"}}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('equipa:benjamins-u10', '{"secoes":[{"title":"Equipa Técnica","members":[{"id":699,"name":"Valter Santos","role":"Treinador Principal","image":"/images/sub102627/775281936_1562951411848930_5382577479657924335_n.jpeg"},{"id":700,"name":"Diogo Pereira","role":"Treinador Principal","image":"/images/sub102627/775259812_2852598708460574_6444092786230306033_n.jpeg"}]},{"title":"Plantel 26/27","members":[{"id":701,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/808124356_1685699276888492_3413033187619890252_n.jpeg","isPromoCard":true},{"id":702,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/809616073_2124438344822010_2945074676134293570_n.jpeg","isPromoCard":true},{"id":703,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/809845375_2317355032409390_7306881457616187518_n.jpeg","isPromoCard":true},{"id":704,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/809876214_1856431208855645_7144449182562481693_n.jpeg","isPromoCard":true},{"id":705,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/810051775_2611869869232765_6082122631679598341_n.jpeg","isPromoCard":true},{"id":706,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/810148768_1080928811204963_8149476428270742489_n.jpeg","isPromoCard":true},{"id":707,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/810215423_1612927110285520_2982497830514934077_n.jpeg","isPromoCard":true},{"id":708,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/810246552_1513179267243164_7425019074807855741_n.jpeg","isPromoCard":true},{"id":709,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/810319732_1942108839787283_2519450564338654523_n.jpeg","isPromoCard":true},{"id":710,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/810449142_1060050993305666_2121721787019748902_n.jpeg","isPromoCard":true},{"id":711,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/810556703_2137264720231781_7974755435624499246_n.jpeg","isPromoCard":true},{"id":712,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/810593802_1013470411705698_6262591989890949068_n.jpeg","isPromoCard":true},{"id":713,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/810593959_1371448868041032_4115885916482906859_n.jpeg","isPromoCard":true},{"id":714,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/810623986_5078934955666468_6284104748694336750_n.jpeg","isPromoCard":true},{"id":715,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/810931459_2531784263929388_9047350632766951299_n.jpeg","isPromoCard":true},{"id":716,"name":"Benjamins Sub-10 26/27","role":"","image":"/images/sub102627/811028542_936040349564253_5861378464923904688_n.jpeg","isPromoCard":true}]}],"trofeus":[],"foto":{"ficheiro":"sub10","altura":1066,"foco":"70%"}}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

INSERT INTO conteudos (chave, dados) VALUES ('equipa:traquinas-u8', '{"secoes":[{"title":"Equipa Técnica","members":[{"id":600,"name":"Ricardo Mendes","role":"Treinador Principal","image":"/images/sub82627/ri.jpeg"}]},{"title":"Plantel 26/27","members":[{"id":601,"name":"Traquinas Sub-8 26/27","role":"","image":"/images/sub82627/793337085_1610516580744813_1347715388280438818_n.jpeg","isPromoCard":true},{"id":602,"name":"Traquinas Sub-8 26/27","role":"","image":"/images/sub82627/793351436_1783688289333486_4523638509228910078_n.jpeg","isPromoCard":true},{"id":603,"name":"Traquinas Sub-8 26/27","role":"","image":"/images/sub82627/795776047_1384688930462852_7573860088162202326_n.jpeg","isPromoCard":true},{"id":604,"name":"Traquinas Sub-8 26/27","role":"","image":"/images/sub82627/800484475_1783606232677000_1165865555158169287_n.jpeg","isPromoCard":true},{"id":605,"name":"Traquinas Sub-8 26/27","role":"","image":"/images/sub82627/812315042_1756847265601237_3050962143658597496_n.jpeg","isPromoCard":true},{"id":606,"name":"Traquinas Sub-8 26/27","role":"","image":"/images/sub82627/812427425_1989971228535715_8612563527695643284_n.jpeg","isPromoCard":true},{"id":607,"name":"Traquinas Sub-8 26/27","role":"","image":"/images/sub82627/813101594_1088075920848209_5930534728564688932_n.jpeg","isPromoCard":true},{"id":608,"name":"Traquinas Sub-8 26/27","role":"","image":"/images/sub82627/813698118_1080804128028015_2593771581408495095_n.jpeg","isPromoCard":true},{"id":609,"name":"Traquinas Sub-8 26/27","role":"","image":"/images/sub82627/813715435_1051718254359004_1432499739189842357_n.jpeg","isPromoCard":true},{"id":610,"name":"Traquinas Sub-8 26/27","role":"","image":"/images/sub82627/813825541_1806809980341970_2460360953126007077_n.jpeg","isPromoCard":true}]}],"trofeus":[],"foto":{"ficheiro":"sub8","altura":1084,"foco":"31%"}}'::jsonb)
ON CONFLICT (chave) DO NOTHING;

COMMIT;
