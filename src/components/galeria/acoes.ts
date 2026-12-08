import { useCallback, useEffect, useRef, useState } from 'react';
import type { Album } from './albuns';
import { criarZip, type Ficheiro } from './zip';
import { SITE, copiarTexto } from '../noticias/texto';

/** Partilha nativa no telemóvel; no computador copia a ligação */
export async function partilharAlbum(album: Album): Promise<'partilhado' | 'copiado' | 'falhou'> {
  const url = `${SITE}${album.rota}`;
  if (navigator.share) {
    try {
      await navigator.share({ title: album.titulo, text: `${album.titulo}, ${album.competicao}`, url });
      return 'partilhado';
    } catch (e) {
      // Fechar a folha de partilha não é erro
      if (e instanceof DOMException && e.name === 'AbortError') return 'partilhado';
    }
  }
  return (await copiarTexto(url)) ? 'copiado' : 'falhou';
}

/** Mensagem curta depois de partilhar, que some sozinha */
export function usePartilha(album: Album | undefined) {
  const [aviso, setAviso] = useState<string | null>(null);
  const relogio = useRef<number>();
  useEffect(() => () => window.clearTimeout(relogio.current), []);

  const partilhar = useCallback(async () => {
    if (!album) return;
    const r = await partilharAlbum(album);
    const texto = r === 'copiado' ? 'Ligação copiada' : r === 'falhou' ? 'Não foi possível copiar a ligação' : null;
    setAviso(texto);
    window.clearTimeout(relogio.current);
    if (texto) relogio.current = window.setTimeout(() => setAviso(null), 3000);
  }, [album]);

  return { partilhar, aviso };
}

const slug = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'album';

const extensao = (url: string) => url.split('?')[0].match(/\.(jpe?g|png|webp|gif)$/i)?.[1].toLowerCase() ?? 'jpg';

export type EstadoDescarga =
  | { fase: 'parado' }
  | { fase: 'a-preparar'; feitas: number; total: number }
  | { fase: 'aviso'; mensagem: string };

/** Descarrega as fotos do álbum num zip, com progresso */
export function useDescarregarAlbum(album: Album | undefined) {
  const [estado, setEstado] = useState<EstadoDescarga>({ fase: 'parado' });
  const ativo = useRef(true);
  useEffect(() => {
    ativo.current = true;
    return () => {
      ativo.current = false;
    };
  }, []);

  const descarregar = useCallback(async () => {
    if (!album || estado.fase === 'a-preparar') return;
    const total = album.fotos.length;
    const base = slug(album.titulo);
    const ficheiros: Ficheiro[] = [];
    let feitas = 0;
    setEstado({ fase: 'a-preparar', feitas, total });

    // Quatro pedidos de cada vez, para não entupir a ligação no telemóvel
    const fila = album.fotos.map((f, i) => ({ url: f.url, i }));
    const trabalhar = async () => {
      for (let item = fila.shift(); item; item = fila.shift()) {
        try {
          const r = await fetch(item.url);
          if (r.ok) {
            const dados = new Uint8Array(await r.arrayBuffer());
            const n = String(item.i + 1).padStart(String(total).length, '0');
            ficheiros.push({ nome: `${base}-${n}.${extensao(item.url)}`, dados });
          }
        } catch {
          // Foto que não chega fica de fora; as outras seguem
        }
        feitas += 1;
        if (ativo.current) setEstado({ fase: 'a-preparar', feitas, total });
      }
    };
    await Promise.all(Array.from({ length: Math.min(4, total) }, trabalhar));
    if (!ativo.current) return;

    if (!ficheiros.length) {
      setEstado({ fase: 'aviso', mensagem: 'Não foi possível descarregar as fotos. Tenta outra vez.' });
      return;
    }
    ficheiros.sort((a, b) => a.nome.localeCompare(b.nome));
    const url = URL.createObjectURL(criarZip(ficheiros));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${base}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    const faltam = total - ficheiros.length;
    setEstado(
      faltam
        ? { fase: 'aviso', mensagem: `${faltam} ${faltam === 1 ? 'foto não chegou' : 'fotos não chegaram'} e ${faltam === 1 ? 'ficou' : 'ficaram'} fora do zip.` }
        : { fase: 'parado' },
    );
  }, [album, estado.fase]);

  return { estado, descarregar };
}
