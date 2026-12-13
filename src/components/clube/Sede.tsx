import React from 'react';
import { Camera, Coffee, FileText, MapPin, Trophy } from 'lucide-react';
import { Band } from '../ui/kit';
import { ANCORA } from './Capitulos';
import { useEditavel } from '@/lib/conteudo';

const FOTOGRAFIAS = [
  {
    foto: 'sede' as const,
    alt: 'Sessão na sede da AD São Romão, com jovens sentados diante das vitrines de troféus e dos cachecóis do clube',
    legenda: 'A sede',
  },
  {
    foto: 'trofeus' as const,
    alt: 'Vitrine da Sala de Troféus com taças e placas das épocas de 2000 a 2012',
    legenda: 'Sala de Troféus',
  },
];

const ESPACOS = [
  { titulo: 'Sala de Troféus', texto: 'O nosso orgulho exposto em vitrines de glória.', icon: Trophy },
  { titulo: 'Arquivo Histórico', texto: 'Documentos fundadores e registos desde 1962.', icon: FileText },
  { titulo: 'Espaço de Convívio', texto: 'Ponto de encontro para sócios e adeptos.', icon: Coffee },
];

/** Capítulo «Sede»: as fotografias da sede e o que lá se guarda */
export const Sede: React.FC = () => {
  const { fotos } = useEditavel('clube:geral');
  return (
    <Band tom="white" id="sede" className={ANCORA} inner="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:gap-12">
      <div className="grid grid-cols-2 items-start gap-3.5">
        {FOTOGRAFIAS.map(({ foto, alt, legenda }, i) => (
          <figure key={legenda} className={`relative aspect-[3/4] overflow-hidden rounded-lg bg-[#0a3570] ${i ? 'mt-10' : ''}`}>
            <img src={fotos[foto]} alt={alt} loading="lazy" className="h-full w-full object-cover" />
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(0deg,rgba(2,26,60,0.85),transparent)]" />
            <figcaption className="absolute inset-x-3.5 bottom-3 flex items-center gap-2 text-[12.5px] font-medium leading-snug text-white/[0.85]">
              <Camera size={14} aria-hidden="true" className="flex-none" />
              {legenda}
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="font-display text-[30px] font-bold uppercase leading-none text-navy-900 md:text-[38px] lg:text-[46px]">
          Sede, a guardiã da mística
        </h2>
        <p className="max-w-[65ch] text-[16.5px] leading-relaxed">
          Mais do que paredes e teto, a nossa sede é o cofre das nossas memórias. É aqui que preservamos cada taça
          erguida, cada fotografia amarelada pelo tempo e cada documento que comprova a nossa longa caminhada desde 1962.
          Um espaço de encontro entre o passado glorioso e o futuro que construímos juntos.
        </p>
        <ul className="flex flex-col">
          {ESPACOS.map(({ titulo, texto, icon: Icon }, i) => (
            <li key={titulo} className={`flex items-start gap-3.5 py-[13px] ${i ? 'border-t border-[#e2e8f1]' : ''}`}>
              <Icon size={20} aria-hidden="true" className="mt-0.5 flex-none text-navy-800" />
              <div>
                <h3 className="font-bold">{titulo}</h3>
                <p className="text-sm text-mut">{texto}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="flex items-start gap-2 text-sm text-mut">
          <MapPin size={16} aria-hidden="true" className="mt-0.5 flex-none" />
          <span>Praça de São Pedro, Nº1 A, 6270-287 São Romão · secretaria de seg a sex, 18h–20h, e ao sábado, 10h–12h30</span>
        </p>
      </div>
    </Band>
  );
};
