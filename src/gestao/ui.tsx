import React, { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ChevronRight, Handshake, ImageOff, Images, Loader2, LogOut, MoreHorizontal, Newspaper, ShoppingBag } from 'lucide-react';
import { sair } from './sessao';

/*
 * Peças da gestão. Feitas para o telemóvel na mão: alvos de 44 px ou mais,
 * a ação principal em baixo ao alcance do polegar, texto a 16 px nos campos
 * para o iPhone não fazer zoom. Herda o kit Nova Época: navy, amarelo como
 * superfície, Oswald nos títulos com a barra amarela de 4×22.
 */

export const BASE = '/adsromaoadmingestao';

export const FOCO =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--foco,#032d61)]';

/** "2026-12-08" de hoje, no fuso do telemóvel */
export function hojeIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ── Estrutura do ecrã ────────────────────────────────────────

const ALTURA_SEPARADORES = 64;
const ALTURA_BARRA = 80;

interface TopoProps {
  titulo: string;
  /** Seta para trás, com o destino dito em voz alta pelo leitor de ecrã */
  voltar?: { rotulo: string; onClick: () => void };
  acao?: React.ReactNode;
}

export function Topo({ titulo, voltar, acao }: TopoProps) {
  return (
    <header className="sticky top-0 z-30 bg-navy-950 pt-[env(safe-area-inset-top)] text-white [--foco:#FFD700]">
      <div className="mx-auto flex h-14 max-w-[520px] items-center gap-1 px-2">
        {voltar ? (
          <button
            type="button"
            onClick={voltar.onClick}
            aria-label={voltar.rotulo}
            className={`grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/10 ${FOCO}`}
          >
            <ArrowLeft size={22} aria-hidden="true" />
          </button>
        ) : (
          <span className="w-2.5" />
        )}
        <h1 className="flex min-w-0 flex-1 items-center gap-2.5 font-display text-[19px] font-semibold uppercase leading-none tracking-[0.02em]">
          <span aria-hidden="true" className="h-[22px] w-1 shrink-0 bg-yellow-400" />
          <span className="truncate">{titulo}</span>
        </h1>
        {acao}
      </div>
    </header>
  );
}

/** Sair da conta, no topo das listas */
export function SairTopo() {
  const [aSair, setASair] = useState(false);
  const avisar = useAvisar();
  return (
    <button
      type="button"
      disabled={aSair}
      onClick={async () => {
        setASair(true);
        const erro = await sair();
        if (!erro) return;
        setASair(false);
        avisar(erro, true);
      }}
      className={`flex h-11 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[14px] font-semibold text-white/[0.85] hover:bg-white/10 hover:text-white disabled:opacity-60 ${FOCO}`}
    >
      <LogOut size={18} aria-hidden="true" />
      Sair
    </button>
  );
}

const SEPARADORES = [
  { para: `${BASE}/galeria`, rotulo: 'Galeria', Icone: Images },
  { para: `${BASE}/noticias`, rotulo: 'Notícias', Icone: Newspaper },
  { para: `${BASE}/loja`, rotulo: 'Loja', Icone: ShoppingBag },
  { para: `${BASE}/parceiros`, rotulo: 'Parceiros', Icone: Handshake },
  { para: `${BASE}/mais`, rotulo: 'Mais', Icone: MoreHorizontal },
];

function Separadores() {
  return (
    <nav
      aria-label="Secções da gestão"
      className="fixed inset-x-0 bottom-0 z-30 bg-navy-950 pb-[env(safe-area-inset-bottom)] [--foco:#FFD700]"
    >
      <ul className="mx-auto grid max-w-[520px] grid-cols-5">
        {SEPARADORES.map(({ para, rotulo, Icone }) => (
          <li key={para}>
            <NavLink
              to={para}
              className={({ isActive }) =>
                `relative flex h-16 flex-col items-center justify-center gap-1 text-[12.5px] font-semibold ${FOCO} focus-visible:-outline-offset-4 ${
                  isActive ? 'text-yellow-400' : 'text-white/[0.72] hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <span aria-hidden="true" className="absolute inset-x-6 top-0 h-[3px] bg-yellow-400" />}
                  <Icone size={22} aria-hidden="true" strokeWidth={isActive ? 2.25 : 1.75} />
                  {rotulo}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

interface EcraProps {
  topo: React.ReactNode;
  /** Ação principal, fixa em baixo */
  barra?: React.ReactNode;
  separadores?: boolean;
  children: React.ReactNode;
}

/** Um ecrã da gestão: topo fixo, conteúdo, ação principal e separadores em baixo */
export function Ecra({ topo, barra, separadores = false, children }: EcraProps) {
  const fundo = (barra ? ALTURA_BARRA : 0) + (separadores ? ALTURA_SEPARADORES : 0);
  return (
    <div className="min-h-[100dvh] bg-bone text-ink [--foco:#032d61]">
      {topo}
      <main
        className="mx-auto flex max-w-[520px] flex-col gap-6 px-4 pt-5"
        style={{ paddingBottom: `calc(${fundo + 28}px + env(safe-area-inset-bottom))` }}
      >
        {children}
      </main>
      {barra && (
        <div
          className="fixed inset-x-0 z-20 border-t border-line bg-white"
          style={{ bottom: separadores ? `calc(${ALTURA_SEPARADORES}px + env(safe-area-inset-bottom))` : 0 }}
        >
          <div
            className="mx-auto flex max-w-[520px] gap-3 px-4 pt-3"
            style={{ paddingBottom: separadores ? 12 : 'calc(12px + env(safe-area-inset-bottom))' }}
          >
            {barra}
          </div>
        </div>
      )}
      {separadores && <Separadores />}
    </div>
  );
}

/** Secção com o título da casa: barra amarela e Oswald */
export function Seccao({ titulo, extra, children }: { titulo: string; extra?: React.ReactNode; children: React.ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3.5">
      <div className="flex min-h-[28px] items-center gap-2.5">
        <span aria-hidden="true" className="h-[22px] w-1 shrink-0 bg-yellow-400" />
        <h2 id={id} className="font-display text-[18px] font-semibold uppercase leading-none tracking-[0.02em] text-navy-900">
          {titulo}
        </h2>
        {extra && <div className="ml-auto">{extra}</div>}
      </div>
      {children}
    </section>
  );
}

// ── Botões ───────────────────────────────────────────────────

type Variante = 'principal' | 'secundario' | 'contornoEscuro' | 'perigo' | 'perigoSuave';

const VARIANTES: Record<Variante, string> = {
  principal: 'bg-yellow-400 text-navy-950 hover:bg-yellow-500 disabled:bg-bone-200 disabled:text-mut',
  secundario: 'bg-white text-navy-900 shadow-[inset_0_0_0_1.5px_#032d61] hover:bg-navy-900/5 disabled:text-mut disabled:shadow-[inset_0_0_0_1.5px_#cfd8e6]',
  contornoEscuro: 'bg-transparent text-white shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.45)] hover:bg-white/10 disabled:opacity-60',
  perigo: 'bg-[#b42318] text-white hover:bg-[#9a1d14] disabled:opacity-60',
  perigoSuave: 'bg-white text-[#b42318] shadow-[inset_0_0_0_1.5px_rgba(180,35,24,0.35)] hover:bg-[#b42318]/5 disabled:opacity-60',
};

interface BotaoProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variante?: Variante;
  /** Mostra a roda e o texto do que está a acontecer */
  aEsperar?: string | false;
  pequeno?: boolean;
  className?: string;
}

export const Botao = React.forwardRef<HTMLButtonElement, BotaoProps>(function Botao(
  { variante = 'principal', aEsperar, pequeno, className = '', children, disabled, type = 'button', ...resto },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || !!aEsperar}
      aria-busy={aEsperar ? true : undefined}
      className={`inline-flex min-w-0 items-center justify-center gap-2 rounded-lg font-display font-semibold uppercase leading-none tracking-[0.05em] transition-colors disabled:cursor-not-allowed ${
        pequeno ? 'h-11 px-4 text-[14px]' : 'h-14 px-5 text-[15.5px]'
      } ${VARIANTES[variante]} ${FOCO} ${className}`}
      {...resto}
    >
      {aEsperar ? (
        <>
          <Loader2 size={19} aria-hidden="true" className="shrink-0 motion-safe:animate-spin" />
          <span className="truncate">{aEsperar}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
});

// ── Campos ───────────────────────────────────────────────────

const CAIXA =
  'w-full rounded-lg border border-[#cfd8e6] bg-white px-3.5 text-[16px] text-ink placeholder:text-[#7d89a0] focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/15 aria-[invalid=true]:border-[#b42318]';

interface CampoProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'className'> {
  rotulo: string;
  ajuda?: React.ReactNode;
  erro?: string | null;
}

export function Campo({ rotulo, ajuda, erro, id: idDado, ...resto }: CampoProps) {
  const auto = useId();
  const id = idDado ?? auto;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[14px] font-semibold text-navy-900">
        {rotulo}
      </label>
      <input
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={ajuda || erro ? `${id}-nota` : undefined}
        className={`${CAIXA} h-12`}
        {...resto}
      />
      {(ajuda || erro) && (
        <p id={`${id}-nota`} className={`text-[13.5px] leading-snug ${erro ? 'font-semibold text-[#b42318]' : 'text-mut'}`}>
          {erro || ajuda}
        </p>
      )}
    </div>
  );
}

interface AreaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> {
  rotulo: string;
  ajuda?: React.ReactNode;
  erro?: string | null;
}

export function AreaTexto({ rotulo, ajuda, erro, ...resto }: AreaProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[14px] font-semibold text-navy-900">
        {rotulo}
      </label>
      <textarea
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={ajuda || erro ? `${id}-nota` : undefined}
        className={`${CAIXA} min-h-[220px] py-3 leading-relaxed`}
        {...resto}
      />
      {(ajuda || erro) && (
        <p id={`${id}-nota`} className={`text-[13.5px] leading-snug ${erro ? 'font-semibold text-[#b42318]' : 'text-mut'}`}>
          {erro || ajuda}
        </p>
      )}
    </div>
  );
}

/** Pílula de escolha, com altura de dedo */
export function Opcao({ ligada, onClick, children }: { ligada: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={ligada}
      onClick={onClick}
      className={`inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[14.5px] font-semibold transition-colors ${FOCO} ${
        ligada ? 'bg-navy-900 text-white' : 'bg-white text-navy-900 shadow-[inset_0_0_0_1px_#cfd8e6] hover:shadow-[inset_0_0_0_1px_#032d61]'
      }`}
    >
      {children}
    </button>
  );
}

/** Grupo de pílulas com rótulo; uma ou várias ligadas, conforme quem usa */
export function Opcoes({ rotulo, ajuda, children }: { rotulo: string; ajuda?: React.ReactNode; children: React.ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2">
      <span id={id} className="text-[14px] font-semibold text-navy-900">
        {rotulo}
      </span>
      <div className="flex flex-wrap gap-2">{children}</div>
      {ajuda && <p className="text-[13.5px] leading-snug text-mut">{ajuda}</p>}
    </div>
  );
}

interface InterruptorProps {
  rotulo: string;
  descricao: string;
  ligado: boolean;
  onChange: (ligado: boolean) => void;
  disabled?: boolean;
}

export function Interruptor({ rotulo, descricao, ligado, onChange, disabled }: InterruptorProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      disabled={disabled}
      onClick={() => onChange(!ligado)}
      className={`flex min-h-[68px] w-full items-center gap-4 rounded-lg bg-white px-4 py-3 text-left shadow-[inset_0_0_0_1px_#dfe5ef] disabled:opacity-60 ${FOCO}`}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-semibold text-ink">{rotulo}</span>
        <span className="text-[13.5px] leading-snug text-mut">{descricao}</span>
      </span>
      <span aria-hidden="true" className={`relative h-8 w-[52px] shrink-0 rounded-full transition-colors ${ligado ? 'bg-navy-900' : 'bg-[#c4cddc]'}`}>
        <span
          className={`absolute left-1 top-1 size-6 rounded-full bg-white shadow-[0_1px_3px_rgba(1,11,28,0.3)] transition-transform ${
            ligado ? 'translate-x-5' : ''
          }`}
        />
      </span>
    </button>
  );
}

// ── Estados ──────────────────────────────────────────────────

export function CaixaErro({ texto, tentar }: { texto: string; tentar?: () => void }) {
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-lg bg-white p-4 shadow-[inset_0_0_0_1px_rgba(180,35,24,0.35)]">
      <p className="flex gap-2.5 text-[15px] font-medium leading-snug text-[#8f1c13]">
        <AlertTriangle size={19} aria-hidden="true" className="mt-px shrink-0" />
        {texto}
      </p>
      {tentar && (
        <Botao variante="secundario" pequeno onClick={tentar} className="self-start">
          Tentar outra vez
        </Botao>
      )}
    </div>
  );
}

/** Linhas cinzentas no lugar da lista enquanto chega */
export function ListaACarregar({ rotulo }: { rotulo: string }) {
  return (
    <div role="status" aria-label={rotulo} className="flex flex-col gap-2.5">
      {[0, 1, 2, 3].map((n) => (
        <div key={n} className="flex h-[84px] items-center gap-3.5 rounded-lg bg-white p-2.5 shadow-[inset_0_0_0_1px_#dfe5ef]">
          <div className="size-16 shrink-0 rounded-md bg-bone-200 motion-safe:animate-pulse" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-3.5 w-3/4 rounded bg-bone-200 motion-safe:animate-pulse" />
            <div className="h-3 w-1/2 rounded bg-bone-200 motion-safe:animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Vazio({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-white px-5 py-8 text-center shadow-[inset_0_0_0_1px_#dfe5ef]">
      <p className="font-display text-[18px] font-semibold uppercase text-navy-900">{titulo}</p>
      <p className="text-[14.5px] leading-snug text-mut">{texto}</p>
    </div>
  );
}

interface LinhaProps {
  para: string;
  imagem: string | null;
  titulo: string;
  detalhe: string;
  estados?: React.ReactNode;
}

/** Linha das listas: miniatura, título, detalhe e estado; toda ela abre o editor */
export function LinhaLista({ para, imagem, titulo, detalhe, estados }: LinhaProps) {
  return (
    <li>
      <Link
        to={para}
        className={`flex min-h-[88px] items-center gap-3.5 rounded-lg bg-white p-2.5 pr-2 shadow-[inset_0_0_0_1px_#dfe5ef] transition-colors active:bg-bone-100 ${FOCO}`}
      >
        {imagem ? (
          <img src={imagem} alt="" loading="lazy" className="size-[68px] shrink-0 rounded-md bg-bone-200 object-cover" />
        ) : (
          <span className="grid size-[68px] shrink-0 place-items-center rounded-md bg-bone-200 text-[#7d89a0]">
            <ImageOff size={22} aria-hidden="true" />
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="line-clamp-2 text-[15.5px] font-semibold leading-snug text-ink">{titulo}</span>
          <span className="truncate text-[13.5px] text-mut">{detalhe}</span>
          {estados && <span className="mt-0.5 flex flex-wrap items-center gap-1.5">{estados}</span>}
        </span>
        <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-[#7d89a0]" />
      </Link>
    </li>
  );
}

export function Estado({ ligado, sim, nao }: { ligado: boolean; sim: string; nao: string }) {
  return (
    <span
      className={`inline-flex h-6 items-center rounded px-2 text-[11px] font-bold uppercase leading-none tracking-[0.07em] ${
        ligado ? 'bg-navy-900 text-white' : 'bg-bone-200 text-[#3d4a63]'
      }`}
    >
      {ligado ? sim : nao}
    </span>
  );
}

// ── Folha de baixo (diálogo) ─────────────────────────────────

interface FolhaProps {
  titulo: string;
  texto?: React.ReactNode;
  aberta: boolean;
  fechar: () => void;
  children: React.ReactNode;
}

/** Diálogo que sobe do fundo; fecha com Esc, com o fundo ou com Cancelar */
export function Folha({ titulo, texto, aberta, fechar, children }: FolhaProps) {
  const id = useId();
  const caixa = useRef<HTMLDivElement>(null);
  // Quem usa passa funções novas a cada render: o efeito só corre ao abrir e ao fechar
  const aoFechar = useRef(fechar);
  aoFechar.current = fechar;

  useEffect(() => {
    if (!aberta) return;
    const antes = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    caixa.current?.querySelector<HTMLElement>('button')?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') aoFechar.current();
      // O foco fica dentro da folha enquanto está aberta
      if (e.key === 'Tab' && caixa.current) {
        const alvos = [...caixa.current.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input')];
        if (!alvos.length) return;
        const [primeiro, ultimo] = [alvos[0], alvos[alvos.length - 1]];
        if (e.shiftKey && document.activeElement === primeiro) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primeiro.focus();
        }
      }
    };
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('keydown', tecla);
      document.body.style.overflow = overflow;
      antes?.focus?.();
    };
  }, [aberta]);

  if (!aberta) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div aria-hidden="true" onClick={fechar} className="absolute inset-0 bg-ink/55" />
      <div
        ref={caixa}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className="relative mx-auto flex w-full max-w-[520px] flex-col gap-4 rounded-t-2xl bg-white px-4 pt-5 text-ink [--foco:#032d61]"
        style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' }}
      >
        <div className="flex flex-col gap-1.5 px-1">
          <h2 id={id} className="font-display text-[20px] font-semibold uppercase leading-tight text-navy-900">
            {titulo}
          </h2>
          {texto && <div className="text-[15px] leading-snug text-mut">{texto}</div>}
        </div>
        {children}
      </div>
    </div>
  );
}

interface ConfirmarProps {
  titulo: string;
  texto: React.ReactNode;
  confirmar: string;
  aberta: boolean;
  fechar: () => void;
  aoConfirmar: () => void;
  aEsperar?: string | false;
}

/** Pergunta antes de apagar; o botão vermelho diz o que vai acontecer */
export function Confirmar({ titulo, texto, confirmar, aberta, fechar, aoConfirmar, aEsperar }: ConfirmarProps) {
  return (
    <Folha titulo={titulo} texto={texto} aberta={aberta} fechar={aEsperar ? () => undefined : fechar}>
      <div className="flex flex-col gap-2.5">
        <Botao variante="secundario" onClick={fechar} disabled={!!aEsperar}>
          Cancelar
        </Botao>
        <Botao variante="perigo" onClick={aoConfirmar} aEsperar={aEsperar}>
          {confirmar}
        </Botao>
      </div>
    </Folha>
  );
}

// ── Avisos ───────────────────────────────────────────────────

type Aviso = { id: number; texto: string; erro: boolean };

const ContextoAvisos = createContext<(texto: string, erro?: boolean) => void>(() => undefined);

export const useAvisar = () => useContext(ContextoAvisos);

/** Avisos curtos no topo: "Notícia guardada.", lidos pelo leitor de ecrã */
export function Avisos({ children }: { children: React.ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const seguinte = useRef(0);

  const avisar = useCallback((texto: string, erro = false) => {
    const id = ++seguinte.current;
    // Um erro antigo sai quando chega outro aviso: depois de guardar, já não vale
    setAvisos((l) => [...l.filter((a) => !a.erro).slice(-1), { id, texto, erro }]);
    window.setTimeout(() => setAvisos((l) => l.filter((a) => a.id !== id)), erro ? 6000 : 3500);
  }, []);

  return (
    <ContextoAvisos.Provider value={avisar}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 z-[60] flex flex-col items-center gap-2 px-4"
        style={{ top: 'calc(env(safe-area-inset-top) + 64px)' }}
      >
        {avisos.map((a) => (
          <p
            key={a.id}
            className={`w-full max-w-[488px] rounded-lg px-4 py-3 text-[15px] font-semibold leading-snug shadow-[0_10px_30px_rgba(1,11,28,0.25)] motion-safe:animate-fade-in ${
              a.erro ? 'bg-[#b42318] text-white' : 'bg-navy-900 text-white'
            }`}
          >
            {a.texto}
          </p>
        ))}
      </div>
    </ContextoAvisos.Provider>
  );
}
