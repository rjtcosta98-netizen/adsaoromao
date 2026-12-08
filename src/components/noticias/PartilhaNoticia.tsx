import React, { useEffect, useState } from 'react';
import { Check, Facebook, Link2, MessageCircle } from 'lucide-react';
import type { NewsItem } from '../../types';
import { FOCO } from './CartaoNoticia';
import { copiarTexto, limparTexto, partilhaFacebook, partilhaWhatsApp, urlNoticia } from './texto';

const BOTAO = `inline-flex items-center gap-2 rounded-md px-4 py-[11px] text-sm font-semibold text-navy-900 shadow-[inset_0_0_0_1.5px_#c9d3e3] transition-colors hover:bg-navy-900/5 hover:shadow-[inset_0_0_0_1.5px_#032d61] ${FOCO}`;

type Copia = 'parado' | 'copiada' | 'falhou';

/** Partilha com os endereços públicos da notícia */
export const PartilhaNoticia: React.FC<{ noticia: NewsItem }> = ({ noticia }) => {
  const [copia, setCopia] = useState<Copia>('parado');
  const url = urlNoticia(noticia);
  const titulo = limparTexto(noticia.title);

  useEffect(() => {
    if (copia === 'parado') return;
    const t = window.setTimeout(() => setCopia('parado'), 3000);
    return () => window.clearTimeout(t);
  }, [copia]);

  const copiar = async () => setCopia((await copiarTexto(url)) ? 'copiada' : 'falhou');

  return (
    <section aria-labelledby="partilhar" className="flex flex-col gap-3.5">
      <h2 id="partilhar" className="font-display text-lg font-bold uppercase leading-none text-navy-900">
        Partilhar esta notícia
      </h2>
      <div className="flex flex-wrap gap-2.5">
        <a href={partilhaWhatsApp(titulo, url)} target="_blank" rel="noopener noreferrer" className={BOTAO}>
          <MessageCircle size={16} aria-hidden="true" />
          WhatsApp
        </a>
        <a href={partilhaFacebook(url)} target="_blank" rel="noopener noreferrer" className={BOTAO}>
          <Facebook size={16} aria-hidden="true" />
          Facebook
        </a>
        <button type="button" onClick={copiar} className={BOTAO}>
          {copia === 'copiada' ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
          {copia === 'copiada' ? 'Ligação copiada' : 'Copiar ligação'}
        </button>
      </div>
      <p role="status" className="text-[13.5px] text-mut empty:hidden">
        {copia === 'falhou' ? 'Não foi possível copiar. Copie o endereço na barra do navegador.' : ''}
      </p>
    </section>
  );
};
