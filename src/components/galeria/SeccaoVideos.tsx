import React, { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import type { GalleryVideo } from '../../constants';
import { useEditavel } from '../../lib/conteudo';
import { Band, Btn, Chip, Tag, Title } from '../ui/kit';
import { FOCO } from './EcraInteiro';
import { LeitorVideo } from './LeitorVideo';

type Serie = 'todos' | 'mister' | 'flash' | 'clube';

const SERIES: { id: Exclude<Serie, 'todos'>; nome: string }[] = [
  { id: 'mister', nome: 'As palavras do Mister' },
  { id: 'flash', nome: 'Flash interviews' },
  { id: 'clube', nome: 'Clube' },
];

/** A série sai do título: «As palavras do Mister», «Flash Interview» ou o resto (clube) */
const serieDe = (v: GalleryVideo): Exclude<Serie, 'todos'> =>
  /^as palavras do mister/i.test(v.title) ? 'mister' : /^flash interview/i.test(v.title) ? 'flash' : 'clube';

/** No telemóvel mostra quatro antes de «Ver os N vídeos» */
const NO_TELEMOVEL = 4;

export const SeccaoVideos: React.FC = () => {
  const [serie, setSerie] = useState<Serie>('todos');
  const [todos, setTodos] = useState(false);
  const [aTocar, setATocar] = useState<GalleryVideo | null>(null);
  const videos = useEditavel('videos');

  const contagem = useMemo(() => {
    const c: Record<Serie, number> = { todos: videos.length, mister: 0, flash: 0, clube: 0 };
    for (const v of videos) c[serieDe(v)] += 1;
    return c;
  }, [videos]);

  const lista = serie === 'todos' ? videos : videos.filter((v) => serieDe(v) === serie);

  if (!videos.length) return null;

  return (
    <Band tom="deep" id="videos">
      <Title>Vídeos e reportagens</Title>
      <div className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Séries de vídeos">
        <Chip tone="dark" on={serie === 'todos'} onClick={() => setSerie('todos')}>
          Todos<span className="font-medium opacity-70 tabular-nums">{contagem.todos}</span>
        </Chip>
        {SERIES.filter((s) => contagem[s.id] > 0).map((s) => (
          <Chip key={s.id} tone="dark" on={serie === s.id} onClick={() => setSerie(s.id)}>
            {s.nome}
            <span className="font-medium opacity-70 tabular-nums">{contagem[s.id]}</span>
          </Chip>
        ))}
      </div>

      <ul className="grid grid-cols-2 gap-x-[18px] gap-y-6 md:grid-cols-3 lg:grid-cols-5">
        {lista.map((v, i) => (
          <li key={v.url} className={!todos && i >= NO_TELEMOVEL ? 'hidden sm:block' : ''}>
            <button
              type="button"
              onClick={() => setATocar(v)}
              className={`group flex w-full min-w-0 flex-col gap-2.5 rounded-lg text-left ${FOCO}`}
            >
              <span className="relative block aspect-[9/14] w-full overflow-hidden rounded-lg bg-navy-900">
                <img
                  src={v.poster}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-navy-950/[0.88] to-navy-950/0 to-55%" aria-hidden="true" />
                <span className="absolute left-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-yellow-400 text-navy-950" aria-hidden="true">
                  <Play size={18} className="ml-0.5 fill-current" />
                </span>
                <Tag className="absolute bottom-3 left-3 max-w-[calc(100%-24px)] truncate">{v.subtitle}</Tag>
              </span>
              <span className="font-display text-base font-semibold uppercase leading-[1.15] text-white">
                <span className="sr-only">Ver vídeo: </span>
                {v.title}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {!todos && lista.length > NO_TELEMOVEL && (
        <div className="mt-[22px] sm:hidden">
          <Btn variant="outline" tone="dark" onClick={() => setTodos(true)}>
            Ver os {lista.length} vídeos
          </Btn>
        </div>
      )}

      {aTocar && <LeitorVideo video={aTocar} onFechar={() => setATocar(null)} />}
    </Band>
  );
};
