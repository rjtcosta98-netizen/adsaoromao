import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { LOGO_URL, TEAM_LOGOS } from '../constants';
import { CLUBE, ESTADIO, dataCurta, diaLongo, equipasDoJogo, horaCurta, proximos, useJogos, type Jogo } from '../lib/jogos';

/*
 * ECRÃS DE CARREGAMENTO
 *
 * 1. Arranque (#arranque no index.html): o escudo sobre navy enquanto o
 *    JavaScript carrega, em todas as entradas. Os estilos ficam no <head> do
 *    index.html porque têm de pintar antes do CSS do site; `CarregarPagina`
 *    reaproveita de lá a classe `.arr-barra`.
 * 2. Entrada (`LoadingScreen`): a primeira vez que o site abre numa aba. Dura
 *    3 s: os adeptos com os cachecóis enchem o ecrã, o lema «Juntos e Fortes»
 *    sobe em cima e, por baixo, desenrola-se uma faixa amarela, como um cachecol
 *    erguido na bancada, com o próximo jogo dos seniores (ou, sem jogo, o
 *    cachecol do clube); a barra enche e a cortina sobe e revela o site. Um
 *    toque ou uma tecla salta a espera.
 * 3. Página (`CarregarPagina`): enquanto o código de uma página ainda não chegou.
 */

const DURACAO = 3000;
const SAIDA = 500;
const CHAVE = 'adsr-entrada';

// Adeptos com os cachecóis do clube (a mesma fotografia dos Sócios), reduzida pelo ImageKit:
// inteira nos ecrãs largos e cortada ao centro no telemóvel, que só mostra o meio
const FOTO = 'https://ik.imagekit.io/elementgroup/ADSR/488216606_1220015116791467_442197340549284104_n.jpg';

// A faixa desenrola-se 0,9 s depois de o texto começar e os nomes entram 0,22 s depois. Leva o
// próximo jogo se os dados já tiverem chegado e se a faixa se desenrolar até 1,4 s depois de o ecrã
// abrir, para os nomes ainda se lerem antes da cortina; senão é o cachecol do clube
const ENTRA_FAIXA = 900;
const ENTRA_NOMES = 220;
const LIMITE_JOGO = 1400;

// O mesmo corte do CSS: no telemóvel a faixa leva uma equipa por linha
const TELEMOVEL = '(max-width: 600px)';

/** Primeira entrada nesta sessão do browser; sem acesso ao armazenamento, não mostra */
export const primeiraEntrada = () => {
  try {
    return sessionStorage.getItem(CHAVE) === null;
  } catch {
    return false;
  }
};

/** Tira o arranque do index.html; `suave` desvanece-o antes de o remover */
export const fecharArranque = (suave = true) => {
  const el = document.getElementById('arranque');
  if (!el) return;
  if (!suave) {
    el.remove();
    return;
  }
  el.classList.add('sair');
  window.setTimeout(() => el.remove(), 250);
};

/** Vai dentro do Suspense das páginas: fecha o arranque quando a primeira página está pronta */
export const FimDoArranque: React.FC = () => {
  useEffect(() => {
    fecharArranque();
  }, []);
  return null;
};

/** Enquanto chega o código de uma página; só aparece ao fim de 0,3 s, para não piscar */
export const CarregarPagina: React.FC = () => (
  <div role="status" aria-label="A carregar a página" className="grid min-h-[70vh] place-items-center bg-navy-950">
    <div className="flex animate-[fade-in_0.2s_ease-out_0.3s_both] flex-col items-center gap-6">
      <img src={LOGO_URL} alt="" width={64} height={63} className="h-[63px] w-16 object-contain" />
      <span aria-hidden="true" className="arr-barra" />
    </div>
  </div>
);

/** Endereço do escudo de uma equipa: o do clube, o que vem com o jogo ou o da lista */
const escudoDe = (nome: string, logo: string | null) => (nome === CLUBE ? LOGO_URL : (logo ?? TEAM_LOGOS[nome] ?? null));

/** Escudo numa ponta da faixa; sem imagem (ou se não carregar), as iniciais num círculo navy */
const Escudo: React.FC<{ nome: string; logo: string | null; falhou: boolean }> = ({ nome, logo, falhou: falhouAntes }) => {
  const src = escudoDe(nome, logo);
  const [falhou, setFalhou] = useState(falhouAntes);
  if (src && !falhou) {
    return <img src={src} alt="" width={104} height={104} onError={() => setFalhou(true)} className="ent-esc object-contain" />;
  }
  const iniciais = nome
    .split(/\s+/)
    .filter((p) => p.length > 2 && /^\p{L}/u.test(p)) // sem «(C.Rodrigo)»: o círculo levava o parêntese
    .map((p) => p[0])
    .join('')
    .slice(0, 3)
    .toUpperCase() || nome.slice(0, 2).toUpperCase(); // só palavras curtas: o círculo ficava vazio
  return (
    <span aria-hidden="true" className="ent-esc ent-iniciais grid place-items-center rounded-full bg-navy-950 font-display font-bold leading-none text-yellow-400">
      {iniciais}
    </span>
  );
};

/** Nome curto do clube, como no Início */
const curto = (nome: string) => (nome === CLUBE ? 'São Romão' : nome);

/** Se o texto leva acentos (Á, Ã, Ç...), que na Oswald sobem acima das maiúsculas */
const temAcento = (texto: string) => /\p{M}/u.test(texto.normalize('NFD'));

// Arrumação dos nomes, da preferida ao último recurso: tudo numa linha (só no computador), uma
// equipa por linha e, por fim, cada nome partido em várias linhas
const MODOS = ['uma', 'duas', 'partida'] as const;

/** Encolhe os nomes até caberem entre os escudos: até 70 % em cada arrumação antes de passar à seguinte, e na última até 40 % */
const encaixar = (caixa: HTMLElement) => {
  // A altura conta-se pelos parágrafos e não pelo scrollHeight: com a entrelinha apertada, a caixa
  // das letras passa da linha e o scrollHeight dava sempre mais do que o que se vê
  const cabe = () => {
    const primeiro = caixa.firstElementChild as HTMLElement;
    const ultimo = caixa.lastElementChild as HTMLElement;
    const altura = ultimo.offsetTop + ultimo.offsetHeight - primeiro.offsetTop;
    return caixa.scrollWidth <= caixa.clientWidth + 1 && altura <= caixa.clientHeight + 1;
  };
  const modos = window.matchMedia(TELEMOVEL).matches ? MODOS.slice(1) : MODOS;
  for (const modo of modos) {
    caixa.dataset.modo = modo;
    const piso = modo === 'partida' ? 0.4 : 0.7;
    for (let ajuste = 1; ajuste > piso - 0.01; ajuste -= 0.05) {
      caixa.style.setProperty('--ajuste', ajuste.toFixed(2));
      if (cabe()) return;
    }
  }
};

/** A faixa amarela: o próximo jogo dos seniores ou, sem jogo, o cachecol do clube */
const Faixa: React.FC<{ jogo: Jogo | null; semEscudo: boolean }> = ({ jogo, semEscudo }) => {
  const txt = useRef<HTMLDivElement>(null);

  // Mede antes de pintar, e outra vez se o ecrã rodar ou a Oswald chegar depois
  useLayoutEffect(() => {
    const caixa = txt.current;
    if (!caixa) return;
    const ajustar = () => encaixar(caixa);
    ajustar();
    window.addEventListener('resize', ajustar);
    document.fonts?.addEventListener('loadingdone', ajustar);
    return () => {
      window.removeEventListener('resize', ajustar);
      document.fonts?.removeEventListener('loadingdone', ajustar);
    };
  }, []);

  const [casa, fora] = jogo ? equipasDoJogo(jogo) : [CLUBE, CLUBE];
  const hora = jogo && horaCurta(jogo.hora);
  const logo = jogo?.adversario_logo ?? null;
  return (
    <div className="ent-faixa-pos">
      <div className="ent-faixa text-navy-950">
        <div className="ent-faixa-fila">
          <Escudo nome={casa} logo={logo} falhou={semEscudo && casa !== CLUBE} />
          <div ref={txt} className="ent-faixa-txt">
            {/* O × vai com a equipa de fora: no telemóvel parte em «× Adversário» */}
            <p className={`ent-nomes font-display font-bold uppercase ${jogo && temAcento(curto(fora)) ? 'ent-acento' : ''}`}>
              {jogo ? (
                <>
                  <span className="sr-only">Próximo jogo dos seniores: </span>
                  <span>{curto(casa)}</span>{' '}
                  <span>
                    <span className="sr-only">contra </span>
                    <span aria-hidden="true" className="font-semibold text-navy-900">×</span>
                    {' '}
                    {curto(fora)}
                  </span>
                </>
              ) : (
                <span>AD São Romão</span>
              )}
            </p>
            <p className="ent-data font-display font-medium uppercase text-navy-900">
              {jogo ? (
                <>
                  <span>
                    {diaLongo(jogo.data)} {dataCurta(jogo.data)}
                    {hora && ` · ${hora}`}
                  </span>
                  <span>{jogo.casa ? ESTADIO : 'Fora'}</span>
                </>
              ) : (
                <span>Desde 1962</span>
              )}
            </p>
          </div>
          <Escudo nome={fora} logo={logo} falhou={semEscudo && fora !== CLUBE} />
        </div>
      </div>
    </div>
  );
};

interface Props {
  /** Chamado quando a cortina acaba de subir */
  onFim: () => void;
}

/** Ecrã da primeira entrada na sessão */
export const LoadingScreen: React.FC<Props> = ({ onFim }) => {
  const inicio = useRef(0);
  const [letra, setLetra] = useState(false);
  const [foto, setFoto] = useState(false);
  const [faixa, setFaixa] = useState<{ jogo: Jogo | null; semEscudo: boolean } | null>(null);
  const [sair, setSair] = useState(false);

  // O pedido dos jogos é o mesmo da barra de jogo e do Início: faz-se uma vez e fica partilhado
  const { jogos } = useJogos();
  const proximo = proximos(jogos, 'Seniores')[0] ?? null;
  const ultimoProximo = useRef<Jogo | null>(null);
  const escudosFalhados = useRef(new Set<string>());
  useEffect(() => {
    ultimoProximo.current = proximo;
    // Pede já o escudo do adversário, para não chegar depois da faixa; se der erro, a faixa leva logo as iniciais
    const escudo = proximo && escudoDe(proximo.adversario, proximo.adversario_logo);
    if (!escudo) return;
    const img = new Image();
    img.onerror = () => escudosFalhados.current.add(escudo);
    img.src = escudo;
  }, [proximo]);

  useLayoutEffect(() => {
    inicio.current = performance.now();
    try {
      sessionStorage.setItem(CHAVE, '1');
    } catch {
      // sem armazenamento: primeiraEntrada() já devolve false
    }
    const html = document.documentElement;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = '';
    };
  }, []);

  // O texto só entra com a Oswald carregada, para não trocar de letra a meio (no máximo 0,9 s de espera)
  useEffect(() => {
    let vivo = true;
    const pronta = () => {
      if (vivo) setLetra(true);
    };
    const t = window.setTimeout(pronta, 900);
    Promise.all([document.fonts.load('700 1em Oswald'), document.fonts.load('500 1em Oswald')]).then(pronta, pronta);
    return () => {
      vivo = false;
      window.clearTimeout(t);
    };
  }, []);

  // O arranque (escudo sobre navy) desvanece por cima deste ecrã, também navy, quando o texto começa a entrar
  useEffect(() => {
    if (letra) fecharArranque();
  }, [letra]);

  // A faixa decide-se uma só vez, quando se desenrola: o jogo ou o cachecol do clube, sem trocar a meio
  useEffect(() => {
    if (!letra || sair) return;
    const t = window.setTimeout(() => {
      const aTempo = performance.now() - inicio.current <= LIMITE_JOGO;
      const jogo = aTempo ? ultimoProximo.current : null;
      const escudo = jogo && escudoDe(jogo.adversario, jogo.adversario_logo);
      setFaixa({ jogo, semEscudo: !!escudo && escudosFalhados.current.has(escudo) });
    }, ENTRA_FAIXA);
    return () => window.clearTimeout(t);
  }, [letra, sair]);

  useEffect(() => {
    const saltar = () => setSair(true);
    const t = window.setTimeout(saltar, DURACAO - SAIDA);
    window.addEventListener('keydown', saltar);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', saltar);
    };
  }, []);

  useEffect(() => {
    if (!sair) return;
    // Salto antes de o texto entrar: o arranque ainda está por cima
    fecharArranque();
    const t = window.setTimeout(onFim, SAIDA);
    return () => window.clearTimeout(t);
  }, [sair, onFim]);

  return (
    <div
      role="status"
      aria-label="A abrir o site da AD São Romão"
      onPointerDown={() => setSair(true)}
      className={`ent fixed inset-0 z-[200] overflow-hidden bg-navy-950 text-white ${letra ? 'ent-letra' : ''} ${sair ? 'ent-sair' : ''}`}
    >
      <div aria-hidden="true" className="ent-zoom absolute inset-0">
        <picture>
          <source media="(orientation: portrait) and (max-width: 767px)" srcSet={`${FOTO}?tr=w-700,h-1066,q-62`} />
          <img
            src={`${FOTO}?tr=w-1600,q-62`}
            alt=""
            fetchPriority="high"
            decoding="async"
            onLoad={() => setFoto(true)}
            className={`ent-foto absolute inset-0 h-full w-full object-cover ${foto ? 'ent-foto-pronta' : ''}`}
          />
        </picture>
      </div>
      <div aria-hidden="true" className="ent-veu absolute inset-0" />

      <div className="ent-texto absolute">
        <p className="ent-lema font-display font-bold uppercase">
          <span className="ent-mascara">
            <span className="ent-linha">Juntos e</span>
          </span>
          <span className="ent-mascara">
            <span className="ent-linha ent-l2 text-yellow-400">Fortes</span>
          </span>
        </p>
      </div>

      {faixa && <Faixa jogo={faixa.jogo} semEscudo={faixa.semEscudo} />}

      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-white/[0.16]">
        <span className="ent-enche block h-full w-full bg-yellow-400" />
      </span>

      <style>{`
        /* Medidas do computador a 1280 × 800, em --u, que acompanha o ecrã */
        .ent {
          --u: min(calc(100vw / 1280), calc(100vh / 800));
          --mx: calc(80 * var(--u));
        }
        .ent-zoom { transform: scale(1.14); will-change: transform; }
        .ent-letra .ent-zoom { animation: ent-zoom 3400ms cubic-bezier(0.2, 0.6, 0.2, 1) forwards; }
        .ent-foto { opacity: 0; object-position: 50% 45%; filter: saturate(0.8); transition: opacity 700ms ease-out; }
        .ent-foto-pronta { opacity: 1; }
        /* Véu navy: mais forte em cima, onde fica o lema, e mais leve onde passa a faixa */
        .ent-veu {
          background: linear-gradient(180deg, rgba(2, 26, 60, 0.9) 0%, rgba(2, 26, 60, 0.66) 36%, rgba(2, 26, 60, 0.44) 64%,
            rgba(2, 26, 60, 0.6) 100%);
        }

        .ent-texto { left: var(--mx); right: var(--mx); top: 10.5%; container-type: inline-size; }
        .ent-lema { font-size: calc(150 * var(--u)); font-size: min(calc(150 * var(--u)), 24.5cqi); line-height: 0.86; }
        .ent-mascara { display: block; overflow: hidden; padding-bottom: 0.03em; }
        .ent-linha { display: block; white-space: nowrap; transform: translateY(105%); }
        .ent-letra .ent-linha { animation: ent-subir 750ms cubic-bezier(0.16, 1, 0.3, 1) 250ms forwards; }
        .ent-letra .ent-l2 { animation-delay: 360ms; }

        /* A faixa sai das margens do ecrã, rodada, e desenrola-se da esquerda; depois balança um pouco */
        .ent-faixa-pos {
          --rot: -3deg;
          position: absolute; left: calc(-140 * var(--u)); right: calc(-140 * var(--u)); top: 55%;
          transform: rotate(var(--rot));
          animation: ent-balanca 2200ms ease-in-out forwards;
        }
        .ent-faixa {
          --esc: calc(104 * var(--u));
          --risca: calc(3 * var(--u));
          height: calc(176 * var(--u));
          display: flex; align-items: center; justify-content: center;
          background:
            linear-gradient(#021A3C, #021A3C) 0 calc(12 * var(--u)) / 100% var(--risca) no-repeat,
            linear-gradient(#021A3C, #021A3C) 0 calc(100% - 15 * var(--u)) / 100% var(--risca) no-repeat,
            repeating-linear-gradient(90deg, rgba(2, 26, 60, 0.07) 0 2px, rgba(2, 26, 60, 0) 2px 5px),
            #FFD700;
          box-shadow: 0 calc(30 * var(--u)) calc(50 * var(--u)) calc(-18 * var(--u)) rgba(0, 0, 0, 0.62),
            0 calc(4 * var(--u)) calc(10 * var(--u)) rgba(0, 0, 0, 0.18);
          clip-path: inset(calc(-90 * var(--u)) 100% calc(-90 * var(--u)) 0);
          animation: ent-desenrola 850ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .ent-faixa-fila { display: flex; align-items: center; gap: calc(40 * var(--u)); max-width: calc(100vw - 2 * var(--mx)); }
        .ent-esc { width: var(--esc); height: var(--esc); flex: none; }
        .ent-iniciais { font-size: calc(var(--esc) * 0.34); letter-spacing: 0.02em; }
        .ent-faixa-txt {
          display: flex; flex-direction: column; align-items: center; gap: calc(12 * var(--u));
          min-width: 0; max-height: calc(128 * var(--u)); text-align: center;
          opacity: 0; transform: translateX(calc(-48 * var(--u)));
          animation: ent-mostrar 800ms cubic-bezier(0.16, 1, 0.3, 1) ${ENTRA_NOMES}ms forwards;
        }
        .ent-nomes { font-size: calc(72 * var(--u) * var(--ajuste, 1)); line-height: 0.9; letter-spacing: 0.04em; white-space: nowrap; }
        [data-modo='duas'] .ent-nomes > span, [data-modo='partida'] .ent-nomes > span { display: block; }
        [data-modo='partida'] .ent-nomes { white-space: normal; }
        [data-modo='partida'] .ent-nomes > span { text-wrap: balance; }
        /* Com a entrelinha apertada, os acentos da equipa de fora (Á, Ã) tocavam na linha de cima */
        [data-modo='duas'] .ent-acento, [data-modo='partida'] .ent-acento { line-height: 1.15; }
        .ent-data { font-size: max(11px, calc(19 * var(--u))); line-height: 1.2; letter-spacing: 0.16em; }
        .ent-data > span + span::before { content: " · "; }

        .ent-enche {
          transform: scaleX(0);
          transform-origin: left;
          animation: ent-encher ${DURACAO - SAIDA - 200}ms cubic-bezier(0.45, 0.05, 0.25, 1) 200ms forwards;
        }
        .ent-sair {
          pointer-events: none;
          animation: ent-cortina ${SAIDA}ms cubic-bezier(0.76, 0, 0.24, 1) forwards;
        }

        /* Telemóvel: medidas a 390 × 844; a faixa roda mais, é mais alta e leva uma equipa por linha */
        @media ${TELEMOVEL} {
          .ent {
            --u: min(calc(100vw / 390), calc(100vh / 720));
            --mx: 24px;
          }
          .ent-texto { top: calc(9% + env(safe-area-inset-top, 0px)); }
          .ent-lema { font-size: calc(84 * var(--u)); font-size: min(calc(84 * var(--u)), 24.5cqi); }
          .ent-faixa-pos { --rot: -4deg; left: calc(-90 * var(--u)); right: calc(-90 * var(--u)); top: 39.1%; }
          .ent-faixa {
            --esc: calc(56 * var(--u));
            height: calc(204 * var(--u));
            background-position: 0 calc(10 * var(--u)), 0 calc(100% - 12 * var(--u)), 0 0, 0 0;
          }
          .ent-faixa-fila { gap: calc(12 * var(--u)); }
          .ent-faixa-txt { gap: calc(10 * var(--u)); max-height: calc(156 * var(--u)); }
          .ent-nomes { font-size: calc(34 * var(--u) * var(--ajuste, 1)); line-height: 0.95; letter-spacing: 0.03em; }
          .ent-nomes > span { display: block; }
          .ent-data { font-size: max(11px, calc(11.5 * var(--u))); line-height: 1.45; letter-spacing: 0.08em; }
          .ent-data > span { display: block; }
          .ent-data > span + span::before { content: none; }
        }

        @keyframes ent-zoom { to { transform: scale(1.02); } }
        @keyframes ent-subir { to { transform: none; } }
        @keyframes ent-mostrar { to { opacity: 1; transform: none; } }
        @keyframes ent-desenrola { to { clip-path: inset(calc(-90 * var(--u)) calc(-90 * var(--u)) calc(-90 * var(--u)) 0); } }
        @keyframes ent-balanca {
          0% { transform: rotate(var(--rot)); }
          55% { transform: rotate(calc(var(--rot) + 1.3deg)) translateY(calc(-6 * var(--u))); }
          100% { transform: rotate(calc(var(--rot) + 0.8deg)) translateY(calc(-3 * var(--u))); }
        }
        @keyframes ent-encher { to { transform: scaleX(1); } }
        @keyframes ent-cortina {
          from { clip-path: inset(0 0 0 0); }
          to { clip-path: inset(0 0 100% 0); }
        }
        @keyframes ent-desvanecer { to { opacity: 0; } }

        /* Sem movimento: nada de zoom, máscaras, desenrolar nem balanço; tudo entra e sai a desvanecer */
        @media (prefers-reduced-motion: reduce) {
          .ent-zoom, .ent-letra .ent-zoom { transform: none; animation: none; }
          .ent-linha { transform: none; opacity: 0; }
          .ent-letra .ent-linha { animation-name: ent-mostrar; }
          .ent-faixa-pos { animation: none; }
          .ent-faixa { clip-path: none; opacity: 0; animation: ent-mostrar 500ms ease-out forwards; }
          .ent-faixa-txt { transform: none; }
          .ent-sair { animation-name: ent-desvanecer; animation-timing-function: ease-out; }
        }
      `}</style>
    </div>
  );
};
