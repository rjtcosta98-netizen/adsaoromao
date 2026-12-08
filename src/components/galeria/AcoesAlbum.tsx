import React from 'react';
import { Download, LoaderCircle, Share2 } from 'lucide-react';
import { Btn } from '../ui/kit';
import type { Album } from './albuns';
import { useDescarregarAlbum, usePartilha } from './acoes';

/** Botões Partilhar e Descarregar do álbum, com o estado por baixo */
export const AcoesAlbum: React.FC<{ album: Album }> = ({ album }) => {
  const { partilhar, aviso } = usePartilha(album);
  const { estado, descarregar } = useDescarregarAlbum(album);
  const aPreparar = estado.fase === 'a-preparar';
  return (
    <>
      <Btn variant="outline" tone="light" onClick={partilhar}>
        <Share2 size={16} aria-hidden="true" />
        Partilhar
      </Btn>
      <Btn variant="outline" tone="light" onClick={descarregar} label={aPreparar ? 'A preparar o zip das fotos' : `Descarregar as ${album.fotos.length} fotos num zip`}>
        {aPreparar ? <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
        {aPreparar ? (
          <span className="tabular-nums">
            A preparar {estado.feitas}/{estado.total}
          </span>
        ) : (
          'Descarregar'
        )}
      </Btn>
      <p className="basis-full text-[13.5px] text-mut empty:hidden" role="status">
        {aviso ?? (estado.fase === 'aviso' ? estado.mensagem : '')}
      </p>
    </>
  );
};
