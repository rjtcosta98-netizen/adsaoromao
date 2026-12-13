// Corre com: node --test src/gestao/parceiros.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDoFim, camposDe, ordenarParceiros, paraGravar, validarParceiro, type CamposParceiro, type Parceiro } from './parceirosRegras.ts';

const CAMPOS: CamposParceiro = {
  nome: 'Element Group',
  fundo: '',
  sitio: '',
  nivel: 'Sponsor Principal',
  na_cup: false,
  estado: 'ativo',
  ordem: '0',
  contacto_nome: '',
  contacto_telefone: '',
  contacto_email: '',
  valor: '',
  apoio: '',
  inicio: '',
  fim: '',
  notas: '',
};

const com = (m: Partial<CamposParceiro>): CamposParceiro => ({ ...CAMPOS, ...m });

// ── Ordenação ────────────────────────────────────────────────

test('ordena pelo nível do site, depois pela ordem e pelo nome; sem nível no fim', () => {
  const p = (nome: string, nivel: CamposParceiro['nivel'], ordem: number) => ({ nome, nivel, ordem });
  const lista = [
    p('Cup só', null, 0),
    p('Junta', 'Apoio Local', 1),
    p('Bombeiros', 'Apoio Local', 1),
    p('Município', 'Apoio Local', 0),
    p('Alves', 'Parceiro Silver', 0),
    p('CDT', 'Patrocinador Técnico', 0),
    p('FDM', 'Parceiro Gold', 0),
    p('Element', 'Sponsor Principal', 5),
  ];
  assert.deepEqual(
    ordenarParceiros(lista).map((x) => x.nome),
    ['Element', 'FDM', 'CDT', 'Alves', 'Município', 'Bombeiros', 'Junta', 'Cup só'],
  );
});

test('ordenar não mexe na lista original', () => {
  const lista = [
    { nome: 'B', nivel: 'Apoio Local' as const, ordem: 0 },
    { nome: 'A', nivel: 'Sponsor Principal' as const, ordem: 0 },
  ];
  ordenarParceiros(lista);
  assert.equal(lista[0].nome, 'B');
});

// ── Aviso do fim do acordo ───────────────────────────────────

const HOJE = '2026-12-13';

test('sem aviso se não está ativo ou não tem fim', () => {
  assert.equal(avisoDoFim('por_renovar', '2026-12-01', HOJE), null);
  assert.equal(avisoDoFim('terminado', '2026-12-01', HOJE), null);
  assert.equal(avisoDoFim('ativo', null, HOJE), null);
  assert.equal(avisoDoFim('ativo', '', HOJE), null);
});

test('sem aviso com mais de 30 dias pela frente', () => {
  assert.equal(avisoDoFim('ativo', '2027-01-13', HOJE), null);
});

test('avisa nos 30 dias antes do fim', () => {
  assert.equal(avisoDoFim('ativo', '2027-01-12', HOJE), 'O acordo acaba daqui a 30 dias');
  assert.equal(avisoDoFim('ativo', '2026-12-15', HOJE), 'O acordo acaba daqui a 2 dias');
  assert.equal(avisoDoFim('ativo', '2026-12-14', HOJE), 'O acordo acaba amanhã');
  assert.equal(avisoDoFim('ativo', HOJE, HOJE), 'O acordo acaba hoje');
});

test('avisa quando o acordo já acabou e continua ativo', () => {
  assert.equal(avisoDoFim('ativo', '2026-12-12', HOJE), 'O acordo já acabou');
  assert.equal(avisoDoFim('ativo', '2025-06-30', HOJE), 'O acordo já acabou');
});

test('conta dias certos à volta da mudança da hora', () => {
  assert.equal(avisoDoFim('ativo', '2026-03-30', '2026-03-28'), 'O acordo acaba daqui a 2 dias');
});

// ── Validação ────────────────────────────────────────────────

test('uma ficha completa e certa não tem erros', () => {
  assert.deepEqual(
    validarParceiro(
      com({
        fundo: '#032D61',
        sitio: 'www.elementgroup.pt',
        contacto_email: ' ana@clube.pt ',
        valor: '1500,50',
        ordem: '2',
        inicio: '2026-09-01',
        fim: '2027-06-30',
      }),
    ),
    {},
  );
  assert.deepEqual(validarParceiro(CAMPOS), {});
});

test('o nome é obrigatório', () => {
  assert.ok(validarParceiro(com({ nome: '   ' })).nome);
});

test('a cor tem de ser #rrggbb, com ou sem cardinal', () => {
  assert.ok(validarParceiro(com({ fundo: 'azul' })).fundo);
  assert.ok(validarParceiro(com({ fundo: '#fff' })).fundo);
  assert.ok(validarParceiro(com({ fundo: '#032d6g' })).fundo);
  assert.equal(validarParceiro(com({ fundo: '032d61' })).fundo, undefined);
  assert.equal(validarParceiro(com({ fundo: ' #032d61 ' })).fundo, undefined);
});

test('o email, se houver, tem de ter forma de email', () => {
  assert.ok(validarParceiro(com({ contacto_email: 'ana@' })).contacto_email);
  assert.ok(validarParceiro(com({ contacto_email: 'ana clube.pt' })).contacto_email);
  assert.ok(validarParceiro(com({ contacto_email: 'ana@clube' })).contacto_email);
  assert.equal(validarParceiro(com({ contacto_email: 'ana.silva@clube.pt' })).contacto_email, undefined);
});

test('o fim não pode ser antes do início', () => {
  assert.ok(validarParceiro(com({ inicio: '2026-09-01', fim: '2026-08-31' })).fim);
  assert.equal(validarParceiro(com({ inicio: '2026-09-01', fim: '2026-09-01' })).fim, undefined);
  assert.equal(validarParceiro(com({ fim: '2026-08-31' })).fim, undefined);
  assert.equal(validarParceiro(com({ inicio: '2026-09-01' })).inicio, undefined);
});

test('datas que não existem são recusadas', () => {
  assert.ok(validarParceiro(com({ inicio: '2026-02-30' })).inicio);
  assert.ok(validarParceiro(com({ fim: '30/06/2027' })).fim);
});

test('o valor é um número positivo com até duas casas', () => {
  assert.ok(validarParceiro(com({ valor: '-5' })).valor);
  assert.ok(validarParceiro(com({ valor: '1.500' })).valor);
  assert.ok(validarParceiro(com({ valor: 'mil' })).valor);
  assert.equal(validarParceiro(com({ valor: '1500' })).valor, undefined);
  assert.equal(validarParceiro(com({ valor: '250.5' })).valor, undefined);
});

test('a ordem é um número inteiro', () => {
  assert.ok(validarParceiro(com({ ordem: '1,5' })).ordem);
  assert.ok(validarParceiro(com({ ordem: 'primeiro' })).ordem);
  assert.equal(validarParceiro(com({ ordem: '' })).ordem, undefined);
  assert.equal(validarParceiro(com({ ordem: '-1' })).ordem, undefined);
});

// ── Do ecrã para a base de dados e de volta ──────────────────

test('paraGravar limpa espaços, põe null no que está vazio e converte números', () => {
  const { publico, privado } = paraGravar(
    com({
      nome: '  Element Group ',
      fundo: '032D61',
      sitio: 'www.elementgroup.pt',
      nivel: null,
      na_cup: true,
      estado: 'por_renovar',
      ordem: '',
      contacto_email: ' ana@clube.pt ',
      valor: '1500,50',
      notas: '   ',
      fim: '2027-06-30',
    }),
  );
  assert.deepEqual(publico, {
    nome: 'Element Group',
    fundo: '#032d61',
    sitio: 'https://www.elementgroup.pt',
    nivel: null,
    na_cup: true,
    estado: 'por_renovar',
    ordem: 0,
  });
  assert.deepEqual(privado, {
    contacto_nome: null,
    contacto_telefone: null,
    contacto_email: 'ana@clube.pt',
    valor: 1500.5,
    apoio: null,
    inicio: null,
    fim: '2027-06-30',
    notas: null,
  });
});

test('o sítio com http fica como está', () => {
  assert.equal(paraGravar(com({ sitio: 'http://x.pt' })).publico.sitio, 'http://x.pt');
  assert.equal(paraGravar(com({ sitio: 'HTTPS://x.pt' })).publico.sitio, 'HTTPS://x.pt');
});

test('camposDe e paraGravar dão a volta sem perder nada', () => {
  const p: Parceiro = {
    id: 7,
    nome: 'Climahotel',
    logo: 'parceiros/abc.jpg',
    fundo: '#032d61',
    sitio: 'https://climahotel.pt',
    nivel: 'Parceiro Silver',
    na_cup: true,
    estado: 'ativo',
    ordem: 3,
    privado: {
      contacto_nome: 'Ana',
      contacto_telefone: '912 345 678',
      contacto_email: 'ana@climahotel.pt',
      valor: 250.5,
      apoio: 'Estadia da equipa visitante',
      inicio: '2026-09-01',
      fim: '2027-06-30',
      notas: 'Renova em maio',
    },
  };
  const c = camposDe(p);
  assert.equal(c.valor, '250,5');
  const { publico, privado } = paraGravar(c);
  const { id, logo, privado: antes, ...resto } = p;
  assert.deepEqual(publico, resto);
  assert.deepEqual(privado, antes);
});

test('camposDe aceita um parceiro sem ficha interna', () => {
  const c = camposDe({
    id: 1,
    nome: 'Junta',
    logo: null,
    fundo: null,
    sitio: null,
    nivel: 'Apoio Local',
    na_cup: false,
    estado: 'ativo',
    ordem: 0,
    privado: null,
  });
  assert.equal(c.contacto_email, '');
  assert.equal(c.valor, '');
  assert.equal(c.fundo, '');
});
