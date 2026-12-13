import React, { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { useEditavel } from '../lib/conteudo';
import { Btn, Chip, Title, Wrap } from './ui/kit';
import { ordenarEscaloes, useAlbuns } from './galeria/albuns';
import { CartaoAlbum } from './galeria/CartaoAlbum';
import { DestaqueAlbum } from './galeria/DestaqueAlbum';
import { FOCO } from './galeria/EcraInteiro';
import { SeccaoVideos } from './galeria/SeccaoVideos';

interface GalleryPageProps {
  onNavigate?: (page: string, id?: number) => void;
}

const TODOS = 'Todos';
/** Álbuns na grelha antes de «Ver os N álbuns»: nove no computador, quatro no telemóvel */
const LIMITE = 9;
const NO_TELEMOVEL = 4;

const semAcentos = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const CAMPO =
  'relative flex h-[46px] items-center rounded-md bg-white text-sm text-ink shadow-[inset_0_0_0_1px_#d3dbe8] focus-within:shadow-[inset_0_0_0_2px_#032d61]';

export const GalleryPage: React.FC<GalleryPageProps> = () => {
  // As constantes, com os álbuns publicados na gestão quando chegam
  const { albuns: ALBUNS } = useAlbuns();
  const totalVideos = useEditavel('videos').length;
  const ESCALOES = useMemo(() => ordenarEscaloes([...new Set(ALBUNS.map((a) => a.escalao).filter((e): e is string => !!e))]), [ALBUNS]);
  const EPOCAS = useMemo(() => [...new Set(ALBUNS.map((a) => a.epoca).filter((e): e is string => !!e))], [ALBUNS]);
  const TOTAL_FOTOS = ALBUNS.reduce((s, a) => s + a.fotos.length, 0);
  const [escalao, setEscalao] = useState(TODOS);
  const [epoca, setEpoca] = useState('');
  const [busca, setBusca] = useState('');
  const [antigos, setAntigos] = useState(false);
  const [todos, setTodos] = useState(false);
  const [secao, setSecao] = useState<'albuns' | 'videos'>('albuns');

  const termo = semAcentos(busca.trim());

  // Época e procura filtram primeiro; as contagens dos escalões contam sobre isso
  const base = useMemo(
    () =>
      ALBUNS.filter(
        (a) =>
          (!epoca || a.epoca === epoca) &&
          (!termo || semAcentos(`${a.titulo} ${a.competicao} ${a.escalao ?? ''}`).includes(termo)),
      ),
    [ALBUNS, epoca, termo],
  );
  const contagem = (e: string) => (e === TODOS ? base.length : base.filter((a) => a.escalao === e).length);
  const filtrados = escalao === TODOS ? base : base.filter((a) => a.escalao === escalao);

  // O álbum mais recente abre a página só quando nada está filtrado
  const semFiltros = escalao === TODOS && !epoca && !termo;
  const destaque = semFiltros ? filtrados[0] : undefined;
  const resto = destaque ? filtrados.slice(1) : filtrados;
  const grelha = antigos ? [...resto].reverse() : resto;
  const visiveis = todos ? grelha : grelha.slice(0, LIMITE);

  const limpar = () => {
    setEscalao(TODOS);
    setEpoca('');
    setBusca('');
  };

  const irPara = (id: 'albuns' | 'videos') => {
    setSecao(id);
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <>
      <div className="bg-bone text-ink">
        <Wrap className="flex flex-col gap-[22px] pt-9 md:pt-11">
          <div className="flex flex-col gap-[18px] md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="font-display text-[clamp(40px,4.6vw,60px)] font-bold uppercase leading-none text-navy-900">Galeria</h1>
              <p className="mt-2.5 max-w-[58ch] text-base text-mut">
                Reviva as grandes vitórias, o convívio da nossa comunidade e a garra dos nossos atletas, pela lente oficial do clube.{' '}
                <span className="tabular-nums">{TOTAL_FOTOS}</span> fotos em <span className="tabular-nums">{ALBUNS.length}</span> álbuns e{' '}
                <span className="tabular-nums">{totalVideos}</span> vídeos.
              </p>
            </div>
            <div className="flex gap-2.5">
              <label className={`${CAMPO} min-w-[150px] flex-1 md:w-[200px] md:flex-none`}>
                <span className="sr-only">Época</span>
                <select
                  value={epoca}
                  onChange={(e) => setEpoca(e.target.value)}
                  className="h-full w-full cursor-pointer appearance-none rounded-md bg-transparent pl-3.5 pr-10 focus:outline-none"
                >
                  <option value="">Todas as épocas</option>
                  {EPOCAS.map((e) => (
                    <option key={e} value={e}>
                      Época {e}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className="pointer-events-none absolute right-3.5 text-mut" aria-hidden="true" />
              </label>
              <label className={`${CAMPO} min-w-0 flex-1 md:w-[220px] md:flex-none`}>
                <Search size={16} className="pointer-events-none absolute left-3.5 text-mut" aria-hidden="true" />
                <span className="sr-only">Procurar álbum</span>
                <input
                  type="search"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Procurar álbum"
                  className="h-full w-full min-w-0 rounded-md bg-transparent pl-10 pr-3.5 placeholder:text-mut focus:outline-none"
                />
              </label>
            </div>
          </div>

          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Escalão">
            {[TODOS, ...ESCALOES].map((e) => (
              <Chip key={e} on={escalao === e} onClick={() => setEscalao(e)}>
                {e}
                <span className="font-medium opacity-70 tabular-nums">{contagem(e)}</span>
              </Chip>
            ))}
          </div>

          <nav aria-label="Secções da galeria" className="flex gap-7 border-b border-[#d9e0eb] text-sm font-semibold text-mut">
            {(
              [
                ['albuns', 'Álbuns', filtrados.length],
                ['videos', 'Vídeos', totalVideos],
              ] as const
            ).map(([id, nome, n]) => (
              <button
                key={id}
                type="button"
                onClick={() => irPara(id)}
                className={`rounded-sm py-3 transition-colors ${
                  secao === id ? 'text-navy-900 shadow-[inset_0_-3px_0_#032d61]' : 'hover:text-navy-900'
                } ${FOCO}`}
              >
                {nome} <span className="font-medium opacity-70 tabular-nums">{n}</span>
              </button>
            ))}
          </nav>
        </Wrap>

        <section id="albuns" aria-label="Álbuns" className="pb-14 pt-7">
          {destaque && (
            <Wrap>
              <DestaqueAlbum album={destaque} />
            </Wrap>
          )}

          {(filtrados.length === 0 || grelha.length > 0) && (
            <Wrap className={destaque ? 'pt-11' : ''}>
              <Title
                more={
                  grelha.length > 1
                    ? { onClick: () => setAntigos((v) => !v), label: antigos ? 'Mais antigos primeiro' : 'Mais recentes primeiro' }
                    : undefined
                }
              >
                Álbuns
              </Title>

              {filtrados.length === 0 ? (
                <div className="flex flex-col items-center gap-4 rounded-lg border border-line bg-white px-6 py-12 text-center">
                  <p className="font-display text-xl font-semibold uppercase text-navy-900">Nenhum álbum com estes filtros</p>
                  <p className="text-mut">Experimente outro escalão, outra época ou outra palavra.</p>
                  <Btn variant="outline" tone="light" onClick={limpar}>
                    Limpar filtros
                  </Btn>
                </div>
              ) : (
                grelha.length > 0 && (
                  <>
                    <div className="grid gap-x-[22px] gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
                      {visiveis.map((a, i) => (
                        <CartaoAlbum key={a.id} album={a} className={!todos && i >= NO_TELEMOVEL ? 'hidden sm:flex' : ''} />
                      ))}
                    </div>
                    {!todos && grelha.length > NO_TELEMOVEL && (
                      <div className={`mt-[34px] flex justify-center ${grelha.length > LIMITE ? '' : 'sm:hidden'}`}>
                        <Btn variant="outline" tone="light" onClick={() => setTodos(true)}>
                          Ver os {filtrados.length} álbuns
                        </Btn>
                      </div>
                    )}
                  </>
                )
              )}
            </Wrap>
          )}
        </section>
      </div>

      <SeccaoVideos />
    </>
  );
};
