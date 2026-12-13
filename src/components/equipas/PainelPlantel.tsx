import React, { useId, useMemo, useState } from 'react';
import { Band, Chip, Tag, Title } from '../ui/kit';
import { epocaCurta } from '../../lib/epoca';
import { useEditavel } from '../../lib/conteudo';
import { chaveEquipa } from '../../lib/reservas';
import {
  cartazes,
  equipaTecnica,
  funcao,
  nomeCompleto,
  plantelPorPosicao,
  type DadosEquipa,
  type Jogador,
} from './dados';
import { FOCO_CLARO, Vazio, contar, iniciais } from './pecas';

/*
 * Separador Plantel a toda a largura: uma fila por grupo, com o nome e a
 * contagem à esquerda e a grelha de cartões 4:5 à direita. Abaixo de lg o
 * nome passa a título da fila, com a linha por baixo.
 */

const SOMBRA = 'shadow-[0_10px_24px_rgba(3,45,97,0.14)]';

const GRELHA_JOGADORES = 'grid grid-cols-3 gap-x-2.5 gap-y-4 md:grid-cols-4 md:gap-x-4 md:gap-y-6 lg:grid-cols-5 xl:grid-cols-6';

// Cada cartaz da formação leva dois miúdos: com menos colunas as caras ficam do tamanho das dos seniores
const GRELHA_CARTAZES = 'grid grid-cols-2 gap-x-2.5 gap-y-4 md:grid-cols-3 md:gap-x-4 md:gap-y-6 xl:grid-cols-4';

/** "8 jogadores" ao lado do nome; abaixo de lg só o número */
const Contagem: React.FC<{ n: number; um: string; varios: string }> = ({ n, um, varios }) => (
  <>
    {n}
    <span className="max-lg:sr-only"> {n === 1 ? um : varios}</span>
  </>
);

const Fila: React.FC<{ titulo: string; nota: React.ReactNode; children: React.ReactNode }> = ({ titulo, nota, children }) => {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="pt-[26px] lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-8 lg:border-t lg:border-line lg:py-8 lg:first:border-t-2 lg:first:border-navy-900"
    >
      <div className="mb-3.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 border-b-2 border-navy-900 pb-2.5 lg:mb-0 lg:block lg:border-0 lg:pb-0">
        <h4 id={id} className="font-display text-[18px] font-bold uppercase leading-none text-navy-900 lg:text-[24px] lg:leading-[1.05]">
          {titulo}
        </h4>
        <p className="text-[13px] text-mut tabular-nums lg:mt-2">{nota}</p>
      </div>
      {children}
    </section>
  );
};

/** Título do separador, contagem e, nos seniores, a ordenação */
const Barra: React.FC<{ contagem: string; children?: React.ReactNode }> = ({ contagem, children }) => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 lg:mb-3 lg:flex-nowrap lg:gap-5">
    <Title as="h3" className="!mb-0 text-navy-900">
      Plantel {epocaCurta()}
    </Title>
    <p className="text-sm text-mut tabular-nums">{contagem}</p>
    {children}
  </div>
);

/** Cartão 4:5 que abre a imagem inteira noutro separador; sem imagem não leva ligação */
const Cartao: React.FC<{ href?: string; texto?: React.ReactNode; children: React.ReactNode }> = ({ href, texto, children }) => {
  const imagem = (
    <span className={`relative block aspect-[4/5] overflow-hidden rounded-md bg-navy-900 ${SOMBRA}`}>
      <span className="absolute inset-0 transition-transform duration-300 motion-safe:group-hover:scale-[1.03]">{children}</span>
    </span>
  );
  return (
    <li>
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={`group block rounded-md ${FOCO_CLARO}`}>
          {imagem}
          {texto}
          <span className="sr-only">, abre em tamanho real</span>
        </a>
      ) : (
        <>
          {imagem}
          {texto}
        </>
      )}
    </li>
  );
};

const Legenda: React.FC<{ nome: string; detalhe?: string; reforco?: boolean }> = ({ nome, detalhe, reforco = false }) => (
  <>
    <b className="mt-[7px] block font-display text-[13px] font-semibold uppercase leading-[1.1] text-navy-900 md:mt-2.5 md:text-[15.5px]">
      {nome}
    </b>
    {detalhe && <small className="mt-1 block text-[11.5px] text-mut md:text-[12.5px]">{detalhe}</small>}
    {reforco && <Tag className="mt-1.5">Reforço</Tag>}
  </>
);

// Recorte à altura da cara. Os cartazes dos seniores são histórias 9:16;
// alguns são fotografias quase 4:5 e pedem menos ampliação.
const CORTE = {
  historia: { escala: 1.5, foco: '58% 24%' },
  foto: { escala: 1.28, foco: '50% 18%' },
} as const;

/**
 * Cara do jogador no cartão. O formato só se sabe quando a imagem carrega:
 * até lá fica invisível para não saltar de um recorte para o outro.
 * Se a imagem falhar ficam as iniciais.
 */
const Retrato: React.FC<{ nome: string; src: string; falhou: boolean; aoFalhar: () => void }> = ({ nome, src, falhou, aoFalhar }) => {
  const [formato, setFormato] = useState<keyof typeof CORTE | null>(null);

  if (falhou) {
    return (
      <span aria-hidden="true" className="absolute inset-0 grid place-items-center font-display text-[28px] font-bold text-white/80">
        {iniciais(nome)}
      </span>
    );
  }

  const corte = CORTE[formato ?? 'historia'];
  return (
    <img
      src={src}
      alt=""
      width={1080}
      height={1920}
      loading="lazy"
      decoding="async"
      onLoad={(ev) => {
        const img = ev.currentTarget;
        setFormato(img.naturalHeight / img.naturalWidth < 1.5 ? 'foto' : 'historia');
      }}
      onError={aoFalhar}
      className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-opacity motion-safe:duration-300 ${
        formato ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ objectPosition: corte.foco, transform: `scale(${corte.escala})`, transformOrigin: corte.foco }}
    />
  );
};

/** Cartaz 4:5 da formação, mostrado inteiro; se falhar ficam as iniciais */
const Cartaz: React.FC<{ nome: string; src?: string; falhou: boolean; aoFalhar: () => void }> = ({ nome, src, falhou, aoFalhar }) => {
  if (!src || falhou) {
    return (
      <span aria-hidden="true" className="absolute inset-0 grid place-items-center font-display text-[28px] font-bold text-white/80">
        {iniciais(nome)}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      width={1080}
      height={1350}
      loading="lazy"
      decoding="async"
      onError={aoFalhar}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
};

/* ---------- Seniores: plantel por posições ---------- */

const CartaoJogador: React.FC<{ j: Jogador }> = ({ j }) => {
  const [falhou, setFalhou] = useState(false);
  return (
    <Cartao href={falhou ? undefined : j.imagem} texto={<Legenda nome={j.nome} detalhe={j.posicao} reforco={j.reforco} />}>
      <Retrato nome={j.nome} src={j.imagem} falhou={falhou} aoFalhar={() => setFalhou(true)} />
    </Cartao>
  );
};

const MelhorJogador: React.FC = () => {
  const melhor = useEditavel('melhor_jogador');
  return (
    <Fila titulo={`Melhor jogador ${melhor.epoca}`} nota="Votado pelos adeptos">
      <div className="grid items-end gap-4 md:grid-cols-2">
        <img
          src={melhor.imagem}
          alt={`Cartaz de ${melhor.nome}, jogador do ano ${melhor.epoca}`}
          width={1672}
          height={941}
          loading="lazy"
          decoding="async"
          className={`h-auto w-full rounded-md bg-navy-950 ${SOMBRA}`}
        />
        <div className="flex flex-col items-start gap-1.5">
          <b className="font-display text-[22px] font-bold uppercase leading-none text-navy-900 md:text-[26px]">{melhor.nome}</b>
          <span className="text-[13px] text-mut">{melhor.posicao}</span>
        </div>
      </div>
    </Fila>
  );
};

const PlantelSenior: React.FC<{ d: DadosEquipa }> = ({ d }) => {
  const [ordem, setOrdem] = useState<'posicao' | 'nome'>('posicao');
  const { secoes } = useEditavel(chaveEquipa(d.escalao.slug));
  const grupos = useMemo(() => plantelPorPosicao({ ...d.escalao, secoes }), [d.escalao, secoes]);
  const todos = useMemo(
    () => grupos.flatMap((g) => g.jogadores).sort((a, b) => a.nome.localeCompare(b.nome, 'pt')),
    [grupos],
  );
  const reforcos = todos.filter((j) => j.reforco).length;
  const filas =
    ordem === 'posicao'
      ? grupos.map((g) => ({ titulo: g.titulo === 'Reforços' ? `Reforços ${epocaCurta()}` : g.titulo, jogadores: g.jogadores }))
      : [{ titulo: 'Todos de A a Z', jogadores: todos }];

  return (
    <>
      <Barra contagem={`${contar(todos.length, 'jogador', 'jogadores')} · ${contar(reforcos, 'reforço', 'reforços')}`}>
        <div className="flex w-full gap-2 lg:ml-auto lg:w-auto" role="group" aria-label="Ordenar plantel">
          <Chip on={ordem === 'posicao'} onClick={() => setOrdem('posicao')}>
            Por posição
          </Chip>
          <Chip on={ordem === 'nome'} onClick={() => setOrdem('nome')}>
            A a Z
          </Chip>
        </div>
      </Barra>
      <div>
        {filas.map((f) => (
          <Fila key={f.titulo} titulo={f.titulo} nota={<Contagem n={f.jogadores.length} um="jogador" varios="jogadores" />}>
            <ul className={GRELHA_JOGADORES}>
              {f.jogadores.map((j) => (
                <CartaoJogador key={j.id} j={j} />
              ))}
            </ul>
          </Fila>
        ))}
        <MelhorJogador />
      </div>
    </>
  );
};

/* ---------- Formação: equipa técnica e cartazes oficiais ---------- */

const CartaoTecnico: React.FC<{ nome: string; detalhe: string; src?: string }> = ({ nome, detalhe, src }) => {
  const [falhou, setFalhou] = useState(false);
  return (
    <Cartao href={falhou ? undefined : src} texto={<Legenda nome={nome} detalhe={detalhe} />}>
      <Cartaz nome={nome} src={src} falhou={falhou} aoFalhar={() => setFalhou(true)} />
    </Cartao>
  );
};

const PlantelFormacao: React.FC<{ d: DadosEquipa }> = ({ d }) => {
  const e = { ...d.escalao, secoes: useEditavel(chaveEquipa(d.escalao.slug)).secoes };
  const tecnica = equipaTecnica(e);
  const [falhados, setFalhados] = useState<Set<number>>(() => new Set());
  const lista = cartazes(e).filter((c) => !falhados.has(c.id));

  return (
    <>
      <Barra contagem={contar(lista.length, 'cartaz oficial', 'cartazes oficiais')} />
      <div>
        <Fila titulo="Equipa técnica" nota={<Contagem n={tecnica.length} um="elemento" varios="elementos" />}>
          {tecnica.length ? (
            <ul className={GRELHA_CARTAZES}>
              {tecnica.map((m) => (
                <CartaoTecnico key={m.id} nome={m.name} detalhe={funcao(m.role)} src={m.image} />
              ))}
            </ul>
          ) : (
            <Vazio>Sem equipa técnica registada.</Vazio>
          )}
        </Fila>
        <Fila titulo="Jogadores" nota={<Contagem n={lista.length} um="cartaz" varios="cartazes" />}>
          {lista.length ? (
            <ul className={GRELHA_CARTAZES}>
              {lista.map((c, i) => (
                <Cartao key={c.id} href={c.image}>
                  <img
                    src={c.image}
                    alt={`Cartaz ${i + 1} do plantel ${nomeCompleto(e)} ${epocaCurta()}`}
                    width={1080}
                    height={1350}
                    loading="lazy"
                    decoding="async"
                    onError={() => setFalhados((s) => new Set(s).add(c.id))}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </Cartao>
              ))}
            </ul>
          ) : (
            <Vazio>Os cartazes do plantel {epocaCurta()} ainda não estão disponíveis.</Vazio>
          )}
        </Fila>
      </div>
    </>
  );
};

/* ---------- Separador Plantel ---------- */

export const PainelPlantel: React.FC<{ d: DadosEquipa }> = ({ d }) => (
  <Band tom="bone" className="!pb-12 !pt-7 md:!pb-20 md:!pt-11">
    {d.escalao.formacao ? <PlantelFormacao d={d} /> : <PlantelSenior d={d} />}
  </Band>
);
