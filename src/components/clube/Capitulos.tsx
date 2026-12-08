import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wrap } from '../ui/kit';
import { CAPITULOS } from './dados';

// Altura do menu principal fixo (65 px; 77 px a partir de lg) mais a desta barra
const LIMIAR = 150;

/** Desconto da altura desta barra quando se salta para um capítulo */
export const ANCORA = 'scroll-mt-12 md:scroll-mt-14';

/** Sub-navegação fixa por baixo do menu: leva a cada capítulo e marca o que está à vista */
export const Capitulos: React.FC = () => {
  const [ativo, setAtivo] = useState(CAPITULOS[0].id);
  const barra = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let pedido = 0;
    const medir = () => {
      pedido = 0;
      let atual = CAPITULOS[0].id;
      for (const { id } of CAPITULOS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= LIMIAR) atual = id;
      }
      setAtivo(atual);
    };
    const aoRolar = () => {
      if (!pedido) pedido = window.requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener('scroll', aoRolar, { passive: true });
    window.addEventListener('resize', aoRolar);
    return () => {
      window.removeEventListener('scroll', aoRolar);
      window.removeEventListener('resize', aoRolar);
      if (pedido) window.cancelAnimationFrame(pedido);
    };
  }, []);

  // No telemóvel a barra rola na horizontal: mantém o capítulo ativo à vista
  useEffect(() => {
    const caixa = barra.current;
    const link = caixa?.querySelector<HTMLElement>(`[data-capitulo="${ativo}"]`);
    if (!caixa || !link) return;
    const esquerda = link.offsetLeft - (caixa.clientWidth - link.offsetWidth) / 2;
    caixa.scrollTo({ left: Math.max(0, esquerda) });
  }, [ativo]);

  // O App só desce até à âncora quando o hash muda; repetir o mesmo capítulo também tem de levar lá
  const irPara = (id: string) => document.getElementById(id)?.scrollIntoView({ block: 'start' });

  return (
    <nav aria-label="Capítulos da página" className="sticky top-[65px] z-40 border-b border-[#e2e8f1] bg-white text-navy-900 lg:top-[77px]">
      <Wrap>
        <div ref={barra} className="no-scrollbar -mx-5 flex h-12 items-stretch gap-6 overflow-x-auto px-5 md:mx-0 md:h-14 md:gap-[30px] md:px-0">
          {CAPITULOS.map(({ id, nome }) => {
            const on = id === ativo;
            return (
              <Link
                key={id}
                to={`#${id}`}
                data-capitulo={id}
                aria-current={on ? 'location' : undefined}
                onClick={() => irPara(id)}
                className={`flex shrink-0 items-center whitespace-nowrap font-display text-[13px] uppercase leading-none tracking-[0.06em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-navy-900 md:text-sm ${
                  on ? 'font-bold text-navy-900 shadow-[inset_0_-3px_0_#032d61]' : 'font-medium text-mut hover:text-navy-900'
                }`}
              >
                {nome}
              </Link>
            );
          })}
        </div>
      </Wrap>
    </nav>
  );
};
