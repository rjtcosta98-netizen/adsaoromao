// Corre com: node --test src/gestao/editor/logica.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acrescentar, definirEm, lerEm, limpar, mover, pastaSegura, remover, validar, type Esquema } from './logica.ts';

const CLUBES = [
  { valor: 'adsr', rotulo: 'AD São Romão' },
  { valor: 'seia', rotulo: 'Seia FC' },
];

const TROFEU: Esquema = {
  tipo: 'objeto',
  rotulo: '',
  campos: {
    titulo: { tipo: 'texto', rotulo: 'Título' },
    vezes: { tipo: 'numero', rotulo: 'Vezes' },
    epocas: { tipo: 'textos-por-linha', rotulo: 'Épocas' },
    nota: { tipo: 'texto', rotulo: 'Nota', opcional: true },
  },
};

const DOC: Esquema = {
  tipo: 'objeto',
  rotulo: '',
  campos: {
    trofeus: { tipo: 'lista', rotulo: 'Troféus', novo: 'troféu', item: TROFEU, modelo: { titulo: '', vezes: 1, epocas: [] }, resumo: (t) => t.titulo },
    logo: { tipo: 'imagem', rotulo: 'Logótipo', opcional: 'nulo' },
    promo: { tipo: 'sim', rotulo: 'Cartaz', opcional: true },
    clube: { tipo: 'opcao', rotulo: 'Clube', opcoes: (doc) => doc.clubes },
  },
};

test('mover sobe e desce um item e não sai dos limites', () => {
  assert.deepEqual(mover(['a', 'b', 'c'], 1, -1), ['b', 'a', 'c']);
  assert.deepEqual(mover(['a', 'b', 'c'], 1, 1), ['a', 'c', 'b']);
  const lista = ['a', 'b'];
  assert.equal(mover(lista, 0, -1), lista);
  assert.equal(mover(lista, 1, 1), lista);
});

test('remover tira só o item pedido, sem mexer na lista original', () => {
  const lista = ['a', 'b', 'c'];
  assert.deepEqual(remover(lista, 1), ['a', 'c']);
  assert.deepEqual(lista, ['a', 'b', 'c']);
});

test('acrescentar junta uma cópia do modelo, ou o que a função do modelo dá para o documento', () => {
  const modelo = { titulo: '', epocas: [] as string[] };
  const lista = acrescentar([], modelo, null);
  assert.deepEqual(lista, [modelo]);
  assert.notEqual(lista[0], modelo);
  assert.notEqual((lista[0] as typeof modelo).epocas, modelo.epocas);

  const doc = { proximo: 7 };
  assert.deepEqual(acrescentar([{ id: 1 }], (d: typeof doc) => ({ id: d.proximo }), doc), [{ id: 1 }, { id: 7 }]);
});

test('definirEm muda um valor fundo sem tocar no original', () => {
  const doc = { trofeus: [{ titulo: 'A' }, { titulo: 'B' }], outro: { x: 1 } };
  const novo = definirEm(doc, ['trofeus', 1, 'titulo'], 'C');
  assert.deepEqual(novo, { trofeus: [{ titulo: 'A' }, { titulo: 'C' }], outro: { x: 1 } });
  assert.equal(doc.trofeus[1].titulo, 'B');
  assert.equal(novo.outro, doc.outro);
  assert.equal(lerEm(novo, ['trofeus', 1, 'titulo']), 'C');
  assert.equal(definirEm(doc, [], 5), 5);
});

test('limpar tira os opcionais vazios e grava null nos que o pedem', () => {
  const doc = {
    trofeus: [
      { titulo: 'Campeão', vezes: 2, epocas: [' 2010/11 ', '', '2012/13'], nota: '   ' },
      { titulo: 'Taça', vezes: 1, epocas: ['1988/89'], nota: 'AF Guarda' },
    ],
    logo: '',
    promo: false,
    clube: 'adsr',
  };
  assert.deepEqual(limpar(DOC, doc), {
    trofeus: [
      { titulo: 'Campeão', vezes: 2, epocas: ['2010/11', '2012/13'] },
      { titulo: 'Taça', vezes: 1, epocas: ['1988/89'], nota: 'AF Guarda' },
    ],
    logo: null,
    clube: 'adsr',
  });
});

test('limpar deixa intactos os campos que o esquema não mostra', () => {
  const doc = { id: 'sub8', trofeus: [{ id: 42, titulo: 'A', vezes: 1, epocas: [], extra: { a: [1] } }], clube: 'seia', promo: true };
  assert.deepEqual(limpar(DOC, doc), doc);
});

test('validar aponta o número em falta pelo caminho que se vê no ecrã', () => {
  const doc = { clubes: CLUBES, trofeus: [{ titulo: 'Campeão', vezes: undefined, epocas: [] }], clube: 'adsr' };
  assert.equal(validar(DOC, doc, doc), 'Troféus › Campeão › Vezes: escreve um número.');
  const semTitulo = { ...doc, trofeus: [{ titulo: '', epocas: [] }] };
  assert.equal(validar(DOC, semTitulo, semTitulo), 'Troféus › N.º 1 › Vezes: escreve um número.');
});

test('validar recusa uma escolha que já não existe nas opções do documento', () => {
  const doc = { clubes: CLUBES, trofeus: [], clube: 'benfica' };
  assert.equal(validar(DOC, doc, doc), 'Clube: a escolha que estava já não existe. Escolhe outra.');
  assert.equal(validar(DOC, { ...doc, clube: undefined }, doc), 'Clube: escolhe uma opção.');
  assert.equal(validar(DOC, { ...doc, clube: 'seia' }, doc), null);
});

test('pastaSegura faz da chave um nome de pasta', () => {
  assert.equal(pastaSegura('equipa:juniores-u19'), 'equipa-juniores-u19');
  assert.equal(pastaSegura('cup:2027'), 'cup-2027');
  assert.equal(pastaSegura('melhor_jogador'), 'melhor-jogador');
});

test('validar: confere recusa uma data que o site não consegue ler, mesmo vazia', () => {
  const data: Esquema = {
    tipo: 'texto',
    rotulo: 'Início',
    confere: (v) => (Number.isNaN(Date.parse(String(v ?? ''))) ? 'escreve a data na forma 2027-06-10T00:00:00+01:00.' : null),
  };
  assert.equal(validar(data, '2027-06-10T00:00:00+01:00', {}), null);
  assert.equal(validar(data, '10 de junho', {}), 'Início: escreve a data na forma 2027-06-10T00:00:00+01:00.');
  assert.equal(validar(data, '', {}), 'Início: escreve a data na forma 2027-06-10T00:00:00+01:00.');
});

test('validar: imagem e endereço obrigatórios não gravam vazios; texto vazio grava', () => {
  const pessoa: Esquema = {
    tipo: 'objeto',
    rotulo: '',
    campos: {
      funcao: { tipo: 'texto', rotulo: 'Função' },
      foto: { tipo: 'imagem', rotulo: 'Fotografia' },
      video: { tipo: 'url', rotulo: 'Vídeo', opcional: true },
    },
  };
  assert.equal(validar(pessoa, { funcao: '', foto: '/a.jpg' }, {}), null);
  assert.equal(validar(pessoa, { funcao: 'Guarda-redes', foto: '' }, {}), 'Fotografia: preenche este campo.');
  assert.equal(validar({ tipo: 'url', rotulo: 'Endereço' }, undefined, {}), 'Endereço: preenche este campo.');
});
