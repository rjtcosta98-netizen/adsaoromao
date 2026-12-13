import React, { useState } from 'react';
import { ArrowRight, Check, Download, Share2 } from 'lucide-react';
import { Band, Btn } from '../ui/kit';
import { useEditavel } from '@/lib/conteudo';
import { descarregar } from './calendario';
import { PAGINA, irParaInscricao } from './dados';

/** Fecho: o cartaz do clube, partilhar e descarregar, e a última chamada para a inscrição */
export const Fecho: React.FC = () => {
  const [estado, setEstado] = useState<'pronto' | 'copiado' | 'erro'>('pronto');
  const { cartaz, datas } = useEditavel('cup:2027');

  // Partilha nativa no telemóvel; sem ela, copia o endereço da página
  const partilhar = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ADSR Cup 2027',
          text: `Torneio de futebol de formação em São Romão, Seia: ${datas}.`,
          url: PAGINA,
        });
      } catch {
        // Fechar a folha de partilha não é um erro
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(PAGINA);
      setEstado('copiado');
    } catch {
      setEstado('erro');
    }
  };

  return (
    <Band tom="deep" id="cartaz" inner="grid items-center gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-12">
      <div className="flex flex-col items-start gap-4 lg:order-2">
        <h2 className="font-display text-[clamp(38px,5.2vw,64px)] font-bold uppercase leading-[1.14]">
          Vemo-nos em <span className="text-yellow-400">São Romão</span>
        </h2>
        <p className="max-w-[42ch] text-lg leading-relaxed text-white/80">
          Ajuda a encher as bancadas: partilha a ADSR Cup 2027 com a família, os amigos e quem joga à bola.
        </p>
        <div className="mt-1 flex flex-wrap gap-2.5">
          <Btn onClick={partilhar}>
            {estado === 'copiado' ? <Check size={18} aria-hidden="true" /> : <Share2 size={18} aria-hidden="true" />}
            {estado === 'copiado' ? 'Ligação copiada' : 'Partilhar'}
          </Btn>
          <Btn variant="outline" onClick={() => descarregar(cartaz.original, 'adsr-cup-2027-cartaz.jpg')}>
            <Download size={18} aria-hidden="true" />
            Descarregar o cartaz
          </Btn>
        </div>
        <p role="status" className="min-h-[1.5em] text-sm text-white/80">
          {estado === 'erro' && `Não deu para copiar. O endereço é ${PAGINA.replace('https://www.', '')}`}
        </p>
        <button
          type="button"
          onClick={irParaInscricao}
          className="group inline-flex items-center gap-2 rounded font-display text-[15px] font-semibold uppercase tracking-[0.06em] text-yellow-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400"
        >
          Inscrever a tua equipa
          <ArrowRight size={17} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* O fundo preto do cartaz funde-se com o navy da secção */}
      <picture className="lg:order-1">
        {/* Sem as versões leves (cartaz novo da gestão só com o original) fica só o original */}
        {cartaz.webp800 && cartaz.webp1600 && (
          <source
            type="image/webp"
            srcSet={`${cartaz.webp800} 800w, ${cartaz.webp1600} 1600w`}
            sizes="(min-width: 1280px) 660px, (min-width: 1024px) 55vw, 100vw"
          />
        )}
        <img
          src={cartaz.original}
          alt="Cartaz da ADSR Cup 2027: torneio de futebol a 10, 12 e 13, 19 e 20 de junho, com o emblema da AD São Romão e a mascote"
          width={2048}
          height={1137}
          loading="lazy"
          decoding="async"
          className="h-auto w-full mix-blend-lighten"
        />
      </picture>
    </Band>
  );
};
