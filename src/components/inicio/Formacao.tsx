import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Heart, ShieldCheck, Trophy } from 'lucide-react';
import { Band, Btn, Card } from '../ui/kit';
import { LOGO_URL } from '../../constants';
import { epocaCurta, epocaDesportiva } from '../../lib/epoca';
import { useEditavel } from '../../lib/conteudo';
import { chaveEquipa } from '../../lib/reservas';
import { treinadores, type Escalao, type FotoGrupo } from '../equipas/dados';
import { fontesFotoGrupo } from '../equipas/fotoGrupo';
import { juntar } from '../equipas/pecas';
import { escaloesPorIdade } from '../inscricoes/dados';

const FICHA = [
  { Icone: Trophy, termo: 'Competição', valor: 'Campeonatos distritais' },
  { Icone: ShieldCheck, termo: 'Formação', valor: 'Certificada FPF, 3 estrelas' },
  { Icone: Heart, termo: 'Valores', valor: 'Respeito e ética' },
];

/*
 * Certificações do clube com a imagem real de cada uma, das mesmas fontes
 * que o site já usa (ImageKit do clube). A da FPF é a fotografia do
 * certificado, recortada à placa; a da Bandeira da Ética é o selo do IPDJ.
 */
const CERTIFICACOES = [
  {
    // Espaço inseparável: «3 estrelas» não parte na linha
    nome: 'Entidade Formadora 3 estrelas',
    entidade: 'Federação Portuguesa de Futebol',
    imagem: 'https://ik.imagekit.io/elementgroup/ADSR/ADSR%20CERTIFICADO?tr=cm-extract,x-355,y-125,w-530,h-353',
    alt: 'Certificado de Entidade Formadora da FPF passado à Associação Desportiva de S. Romão',
    largura: 530,
    altura: 353,
    foto: true,
  },
  {
    nome: 'Bandeira da Ética',
    entidade: 'Atribuída pelo IPDJ',
    imagem: 'https://ik.imagekit.io/elementgroup/ADSR/Bandeira%20da%20E%CC%81tica.png',
    alt: 'Selo da Bandeira da Ética',
    largura: 380,
    altura: 250,
    foto: false,
  },
];

/** As duas certificações em miniatura, por baixo do texto de abertura */
const Selos: React.FC = () => (
  <ul aria-label="Certificações do clube" className="grid gap-3.5 xl:grid-flow-col xl:justify-start xl:gap-6">
    {CERTIFICACOES.map((c) => (
      <li key={c.nome}>
        <figure className="flex items-center gap-3.5">
          <div className="aspect-[3/2] w-[84px] flex-none overflow-hidden rounded-md border border-line bg-white shadow-[0_6px_16px_rgba(3,45,97,0.10)] lg:w-[72px]">
            <img
              src={c.imagem}
              alt={c.alt}
              width={c.largura}
              height={c.altura}
              loading="lazy"
              decoding="async"
              className={`h-full w-full ${c.foto ? 'object-cover' : 'object-contain p-[5px]'}`}
            />
          </div>
          <figcaption className="min-w-0 xl:max-w-[172px]">
            <b className="block font-display text-[15px] font-semibold uppercase leading-[1.15] text-navy-900">{c.nome}</b>
            <span className="mt-[3px] block text-[13px] leading-[1.35] text-mut">{c.entidade}</span>
          </figcaption>
        </figure>
      </li>
    ))}
  </ul>
);

/**
 * Fotografia de grupo do escalão no recorte 2:1 da página de equipa, com o
 * mesmo foco (o grupo inteiro, das cabeças aos pés). Sem fotografia, ou se
 * falhar, fica um fundo neutro com o emblema.
 */
const Foto: React.FC<{ e: Escalao; foto: FotoGrupo | null }> = ({ e, foto }) => {
  const [falhou, setFalhou] = useState(false);
  const grupo = falhou ? null : foto;
  const fontes = grupo && fontesFotoGrupo(grupo.ficheiro);
  return (
    <div className="relative aspect-[2/1] overflow-hidden rounded-lg bg-bone-200">
      {grupo && fontes ? (
        <img
          src={fontes.pequena ?? fontes.grande}
          srcSet={fontes.pequena ? `${fontes.pequena} 800w, ${fontes.grande} 1600w` : undefined}
          sizes="(min-width: 1280px) 300px, (min-width: 768px) 320px, calc(100vw - 74px)"
          width={1600}
          height={grupo.altura}
          alt={`Plantel dos ${e.idade ? `${e.nome} (${e.idade})` : e.nome} da AD São Romão`}
          loading="lazy"
          decoding="async"
          onError={() => setFalhou(true)}
          className="h-full w-full object-cover"
          style={{ objectPosition: `center ${grupo.foco}` }}
        />
      ) : (
        <img
          src={LOGO_URL}
          alt=""
          aria-hidden="true"
          width={343}
          height={340}
          loading="lazy"
          decoding="async"
          className="absolute left-1/2 top-1/2 h-auto w-16 -translate-x-1/2 -translate-y-1/2"
        />
      )}
    </div>
  );
};

/** Ano escolhido ao abrir: quem faz 10 anos na época, que cai sempre num escalão de formação (Sub-12) */
const anoInicial = (epoca: string) => Number(epoca.slice(0, 4)) - 10;

const FOCO_ANO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-5px]';

// Abaixo de 360 px os botões com o nome do escalão não cabem numa linha: o texto parte em vez de alargar o cartão
const PARTIR = 'max-[359px]:whitespace-normal max-[359px]:text-center';

/**
 * Encontra o escalão: uma régua com os anos de nascimento da época corrente
 * (os mesmos da página de inscrições) e, por baixo, o escalão do ano escolhido
 * com a fotografia, o treinador e as ligações para a pré-inscrição e o plantel
 */
const Localizador: React.FC = () => {
  const epoca = epocaDesportiva();
  // Do mais novo ao mais velho; a régua vai ao contrário, com os anos a crescer da esquerda para a direita
  const lista = escaloesPorIdade(epoca);
  const regua = [...lista].reverse();
  const totalAnos = regua.reduce((n, x) => n + x.anos.length, 0);

  const [ano, setAno] = useState(() => anoInicial(epoca));
  const info = useRef<HTMLDivElement>(null);

  const atual = lista.find((x) => x.anos.includes(ano)) ?? lista[0];
  const { secoes, foto } = useEditavel(chaveEquipa(atual.escalao.slug));
  const e = { ...atual.escalao, secoes };
  const nomes = treinadores(e).map((m) => m.name);

  const escolher = (novo: number) => {
    if (novo === ano) return;
    setAno(novo);
    // O React troca o texto antes da próxima pintura, por isso a animação já apanha o escalão novo
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      info.current?.animate([{ opacity: 0.35, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], {
        duration: 450,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      });
    }
  };

  return (
    <Card className="mt-[30px] px-4 pb-[22px] pt-5 lg:mt-10 lg:px-8 lg:pb-[30px] lg:pt-7">
      <div className="lg:flex lg:items-baseline lg:justify-between lg:gap-6">
        <h3 className="flex items-center gap-3 font-display text-[21px] font-bold uppercase leading-none text-navy-900">
          <span aria-hidden="true" className="h-[22px] w-1 flex-none bg-yellow-400" />
          Encontra o escalão
        </h3>
        <p className="mt-2 text-[15px] text-mut lg:mt-0">Conta pelo ano de nascimento do atleta. Na dúvida, a secretaria confirma.</p>
      </div>

      <div className="mt-[18px] lg:mt-6" style={{ '--anos': totalAnos } as React.CSSProperties}>
        <div
          role="group"
          aria-label="Ano de nascimento do atleta"
          className="grid grid-cols-4 gap-1.5 sm:grid-cols-7 lg:grid-cols-[repeat(var(--anos),minmax(0,1fr))] lg:gap-0 lg:overflow-hidden lg:rounded-lg lg:border-[1.5px] lg:border-navy-900"
        >
          {regua.map((x, i) =>
            x.anos.map((y, j) => {
              const escolhido = y === ano;
              const irmao = !escolhido && x === atual;
              const senior = !x.escalao.formacao;
              // Linhas da régua em ecrãs largos: navy a abrir cada escalão, fina entre anos, nenhuma no primeiro
              const linha = i === 0 && j === 0 ? 'lg:shadow-none' : j === 0 ? 'lg:shadow-[inset_1.5px_0_0_#032d61]' : 'lg:shadow-[inset_1px_0_0_#dfe5ef]';
              const cor = escolhido
                ? 'bg-navy-900 text-yellow-400 shadow-none focus-visible:outline-yellow-400 lg:before:bg-yellow-400/60'
                : `${irmao ? 'bg-[#e9eef8]' : 'bg-white hover:bg-bone'} text-navy-900 shadow-[inset_0_0_0_1px_#dfe5ef] focus-visible:outline-navy-900 lg:before:bg-bone-300 ${linha}`;
              return (
                <button
                  key={y}
                  type="button"
                  aria-pressed={escolhido}
                  aria-label={`Nascido em ${y}${senior ? ' ou antes' : ''}`}
                  onClick={() => escolher(y)}
                  className={`relative flex h-[54px] flex-col items-center justify-center rounded-md font-display text-[19px] font-semibold leading-none tabular-nums transition-colors lg:h-[76px] lg:rounded-none lg:text-[22px] lg:before:absolute lg:before:left-1/2 lg:before:top-0 lg:before:h-[9px] lg:before:w-px lg:before:content-[''] ${FOCO_ANO} ${cor}`}
                >
                  {y}
                  {senior && (
                    <small className={`mt-1 font-sans text-[10.5px] font-medium leading-none ${escolhido ? 'text-white/80' : 'text-mut'}`}>
                      ou antes
                    </small>
                  )}
                </button>
              );
            }),
          )}
        </div>
        <div aria-hidden="true" className="mt-2.5 hidden lg:grid lg:grid-cols-[repeat(var(--anos),minmax(0,1fr))]">
          {regua.map((x) => (
            <span
              key={x.escalao.slug}
              style={{ gridColumn: `span ${x.anos.length}` }}
              className={`mx-[3px] border-t-[3px] pt-2 text-center font-display text-xs font-semibold uppercase leading-[1.2] tracking-[0.05em] transition-colors ${
                x === atual ? 'border-navy-900 text-navy-900' : 'border-bone-300 text-mut'
              }`}
            >
              {x.escalao.idade ? `${x.escalao.nome} · ${x.escalao.idade}` : x.escalao.nome}
            </span>
          ))}
        </div>
      </div>

      <div
        className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-[18px] border-t border-line pt-5 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] md:items-center md:gap-x-8 lg:mt-[26px] lg:pt-[26px] xl:grid-cols-[300px_minmax(0,1fr)_auto] xl:gap-9"
      >
        {/* Volta a montar a cada escalão, para o browser não deixar a foto do anterior à vista enquanto a nova carrega */}
        <Foto key={e.slug} e={e} foto={foto} />
        {/* Só o texto do resultado é anunciado, inteiro, para o leitor de ecrã não ler pedaços soltos das ligações */}
        <div ref={info} aria-live="polite" aria-atomic="true" className="min-w-0">
          <h4 className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-display text-[clamp(30px,10vw,38px)] font-bold uppercase leading-none text-navy-900 lg:text-[48px]">
            {e.nome}
            {/* Nos Seniores o selo «Sénior» repete o nome: fica à vista mas não é lido */}
            <span
              aria-hidden={e.idade ? undefined : true}
              className="rounded bg-yellow-400 px-[9px] pb-[5px] pt-1.5 text-[17px] font-semibold leading-none tracking-[0.04em] text-navy-950"
            >
              {atual.idade}
            </span>
          </h4>
          <p className="mt-2.5 text-[17px]">
            Nascidos em <b className="whitespace-nowrap tabular-nums">{atual.nascidos}</b>
          </p>
          {nomes.length > 0 && (
            <dl className="mt-4">
              <dt className="text-[11px] font-semibold uppercase leading-none tracking-[0.1em] text-mut">
                {nomes.length > 1 ? 'Treinadores principais' : 'Treinador principal'}
              </dt>
              <dd className="mt-[5px] text-[15.5px] font-semibold">{juntar(nomes)}</dd>
            </dl>
          )}
        </div>
        <div className="flex flex-col gap-2.5 md:col-span-2 md:flex-row md:flex-wrap md:items-center xl:col-span-1 xl:min-w-[270px] xl:flex-col xl:items-stretch">
          <Btn variant="navy" to="/inscricoes" className={PARTIR}>
            Pré-inscrição nos {e.nome}
            <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
          </Btn>
          <Btn variant="outline" tone="light" to="/inscricoes" className={PARTIR}>
            Documentos e mensalidades
          </Btn>
          {/* Só a formação paga mensalidade; nos Seniores a linha fica escondida mas guarda o lugar, para a secção não saltar */}
          <p
            className={`text-center text-[13px] leading-snug text-mut md:order-last md:basis-full md:text-left xl:order-none xl:basis-auto xl:text-center ${
              e.formacao ? '' : 'invisible'
            }`}
          >
            Sócios com desconto na mensalidade da formação.
          </p>
          <Link
            to={`/equipas/${e.slug}#plantel`}
            className="inline-flex items-center justify-center gap-1.5 rounded py-2 text-sm font-semibold text-navy-800 underline-offset-[3px] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
          >
            Ver o plantel dos {e.nome}
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  );
};

/** Captações da época corrente: abertura com as certificações, o localizador de escalão pelo ano e a ficha do clube */
export const Formacao: React.FC = () => (
  <Band tom="bone" id="formacao">
    <div className="grid gap-[18px] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-end lg:gap-14">
      <h2 className="font-display text-[34px] font-bold uppercase leading-none text-navy-900 [text-wrap:balance] lg:text-[clamp(40px,3.9vw,50px)]">
        Captações {epocaCurta()} abertas em todos os escalões
      </h2>
      <div className="grid gap-[22px]">
        <p className="max-w-[56ch] text-[17px] leading-[1.65]">
          Sonhas ser jogador? A AD São Romão é entidade formadora certificada pela FPF. Vem aprender, crescer e vencer com a nossa camisola.
        </p>
        <Selos />
      </div>
    </div>

    <Localizador />

    <ul className="mt-[26px] grid gap-3.5 lg:mt-[30px] lg:flex lg:gap-11">
      {FICHA.map(({ Icone, termo, valor }) => (
        <li key={termo} className="flex items-center gap-3">
          <Icone size={22} aria-hidden="true" className="flex-none text-navy-800" />
          <span>
            <b className="block font-display text-[15px] font-semibold uppercase leading-[1.2] tracking-[0.04em] text-navy-900">{termo}</b>
            <span className="text-sm text-mut">{valor}</span>
          </span>
        </li>
      ))}
    </ul>
  </Band>
);
