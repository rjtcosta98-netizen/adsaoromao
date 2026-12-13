import React, { useState } from 'react';
import { Film, Play } from 'lucide-react';
import { Band, Btn } from '../ui/kit';
import { ANCORA } from './Capitulos';
import { capaDoDocumentario } from './dados';
import { useEditavel } from '@/lib/conteudo';
import { VideoCapa } from './VideoCapa';

/** Capítulo «Memória Viva»: o documentário com testemunhos */
export const MemoriaViva: React.FC = () => {
  const [aTocar, setATocar] = useState(false);
  const { documentario } = useEditavel('clube:geral');

  return (
    <Band tom="deep" id="memoria-viva" className={ANCORA} inner="grid items-center gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-11">
      <VideoCapa
        src={documentario}
        capa={capaDoDocumentario(documentario)}
        rotulo="Ver o documentário Memória Viva"
        aTocar={aTocar}
        onTocar={() => setATocar(true)}
        legenda={
          <>
            <Film size={15} aria-hidden="true" className="flex-none" />
            Memória Viva · documentário
          </>
        }
      />
      <div className="flex flex-col items-start gap-4">
        <h2 className="font-display text-[30px] font-bold uppercase leading-none md:text-[38px] lg:text-[46px]">Memória viva</h2>
        <p className="max-w-[52ch] text-[17px] leading-relaxed text-white/[0.74]">
          Testemunhos de antigos presidentes, jogadores e sócios que construíram a grandeza da AD São Romão. Uma viagem
          emocional pelas nossas raízes.
        </p>
        {!aTocar && (
          <Btn onClick={() => setATocar(true)}>
            <Play size={16} fill="currentColor" aria-hidden="true" />
            Ver o documentário
          </Btn>
        )}
      </div>
    </Band>
  );
};
