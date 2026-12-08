import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400';

interface EcraInteiroProps {
  /** Nome do diálogo para leitores de ecrã */
  titulo: string;
  onFechar: () => void;
  /** Teclas extra (setas do visualizador de fotos) */
  onTecla?: (e: KeyboardEvent) => void;
  /** Barra de cima, ao lado do botão de fechar */
  topo?: React.ReactNode;
  /** Ações de baixo, ao alcance do polegar no telemóvel */
  base?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Leitor em ecrã inteiro: fecha com Escape, no X de cima e no botão de
 * baixo; trava o scroll da página e devolve o foco a quem o abriu.
 */
export const EcraInteiro: React.FC<EcraInteiroProps> = ({ titulo, onFechar, onTecla, topo, base, children }) => {
  const caixa = useRef<HTMLDivElement>(null);
  const fechar = useRef<HTMLButtonElement>(null);
  const teclas = useRef({ onFechar, onTecla });
  teclas.current = { onFechar, onTecla };

  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    fechar.current?.focus();

    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') teclas.current.onFechar();
      else if (e.key === 'Tab') {
        // O foco fica dentro do diálogo
        const focaveis = caixa.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], video[controls]');
        if (!focaveis?.length) return;
        const primeiro = focaveis[0];
        const ultimo = focaveis[focaveis.length - 1];
        if (e.shiftKey && document.activeElement === primeiro) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primeiro.focus();
        }
      } else teclas.current.onTecla?.(e);
    };
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('keydown', tecla);
      document.body.style.overflow = overflow;
      antes?.focus?.();
    };
  }, []);

  return (
    <div
      ref={caixa}
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      className="fixed inset-0 z-[100] flex flex-col bg-navy-950/[0.97] text-white"
    >
      <div className="flex items-start gap-3 p-3 md:p-5">
        <div className="min-w-0 flex-1">{topo}</div>
        <button
          ref={fechar}
          type="button"
          onClick={onFechar}
          aria-label="Fechar"
          className={`grid h-11 w-11 flex-none place-items-center rounded-full bg-white/[0.12] transition-colors hover:bg-white/25 ${FOCO}`}
        >
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 md:px-5" onClick={onFechar}>
        <div className="contents" onClick={(e) => e.stopPropagation()}>
          {children}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 p-3 pb-[max(12px,env(safe-area-inset-bottom))] md:p-5">
        {base}
      </div>
    </div>
  );
};
