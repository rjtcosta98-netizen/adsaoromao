import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Search, X } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Btn, Chip, Title, Wrap } from './ui/kit';
import { maisRecentes } from './noticias/datas';
import { CartaoNoticia, FOCO, LinhaNoticia, NoticiaDestaque } from './noticias/CartaoNoticia';
import { limparTexto, nomeCategoria } from './noticias/texto';

interface NewsPageProps {
  onNavigate: (page: string, id?: number) => void;
  activePage?: string;
  cartCount?: number;
  onOpenCart?: () => void;
}

const TODAS = 'TODAS';

const semAcentos = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export const NewsPage: React.FC<NewsPageProps> = () => {
  const { news } = useData();
  const [categoria, setCategoria] = useState(TODAS);
  const [busca, setBusca] = useState('');

  const ordenadas = useMemo(() => maisRecentes(news, (n) => n.date), [news]);
  const categorias = useMemo(() => [...new Set(ordenadas.map((n) => n.category))], [ordenadas]);

  const termo = semAcentos(busca.trim());
  // A procura filtra primeiro; as contagens das categorias contam sobre isso
  const procuradas = termo
    ? ordenadas.filter((n) => semAcentos(limparTexto(`${n.title} ${n.excerpt}`)).includes(termo))
    : ordenadas;
  const contagem = (c: string) => (c === TODAS ? procuradas.length : procuradas.filter((n) => n.category === c).length);
  const filtradas = categoria === TODAS ? procuradas : procuradas.filter((n) => n.category === categoria);

  const [destaque, ...outras] = filtradas;
  const comFiltros = categoria !== TODAS || !!termo;
  const limpar = () => {
    setCategoria(TODAS);
    setBusca('');
  };

  return (
    <div className="bg-bone text-ink">
      <Wrap className="flex flex-col gap-4 pb-7 pt-9">
        <nav aria-label="Caminho">
          <ol className="flex items-center gap-1.5 text-[13px] font-medium text-mut">
            <li>
              <Link to="/" className={`rounded hover:text-navy-900 hover:underline ${FOCO}`}>
                Início
              </Link>
            </li>
            <li aria-hidden="true" className="flex opacity-70">
              <ChevronRight size={14} />
            </li>
            <li aria-current="page" className="font-semibold">
              Notícias
            </li>
          </ol>
        </nav>
        <div className="flex flex-col gap-[18px] md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2.5">
            <h1 className="font-display text-[clamp(40px,4.8vw,64px)] font-bold uppercase leading-none text-navy-900">Notícias</h1>
            <p className="max-w-[58ch] text-[17px] text-mut">Fique atualizado com os destaques do clube.</p>
          </div>
          <label className="relative flex h-[46px] w-full items-center rounded-md bg-white text-sm text-ink shadow-[inset_0_0_0_1px_#d3dbe8] focus-within:shadow-[inset_0_0_0_2px_#032d61] md:w-[320px]">
            <Search size={16} className="pointer-events-none absolute left-3.5 text-mut" aria-hidden="true" />
            <span className="sr-only">Procurar notícias</span>
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Procurar notícias"
              className="h-full w-full min-w-0 rounded-md bg-transparent pl-10 pr-3.5 placeholder:text-mut focus:outline-none"
            />
          </label>
        </div>
      </Wrap>

      {/* Fica colada debaixo do menu ao descer */}
      <div className="sticky top-16 z-30 border-y border-[#e3e8f0] bg-white shadow-[0_8px_20px_rgba(3,45,97,0.06)] lg:top-[76px]">
        <Wrap className="flex items-center justify-between gap-4 py-3.5">
          <div className="-mx-5 flex min-w-0 gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Categoria">
            {[TODAS, ...categorias].map((c) => (
              <Chip key={c} on={categoria === c} onClick={() => setCategoria(c)}>
                {c === TODAS ? 'Todas' : nomeCategoria(c)}
                <span className="font-medium opacity-70 tabular-nums">{contagem(c)}</span>
              </Chip>
            ))}
          </div>
          <span className="hidden whitespace-nowrap text-[13px] text-mut tabular-nums md:block">
            {filtradas.length} {filtradas.length === 1 ? 'notícia' : 'notícias'}
          </span>
        </Wrap>
      </div>

      <Wrap className="flex flex-col gap-14 py-10 md:py-16">
        {destaque ? (
          <>
            <NoticiaDestaque noticia={destaque} />
            {outras.length > 0 && (
              <section aria-labelledby="mais-noticias">
                <Title id="mais-noticias">Mais notícias</Title>
                <ul className="hidden gap-6 sm:grid sm:grid-cols-2 lg:grid-cols-3">
                  {outras.map((n) => (
                    <li key={n.id}>
                      <CartaoNoticia noticia={n} />
                    </li>
                  ))}
                </ul>
                <ul className="sm:hidden">
                  {outras.map((n) => (
                    <li key={n.id}>
                      <LinhaNoticia noticia={n} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-lg border border-line bg-white px-6 py-12 text-center">
            {comFiltros ? (
              <>
                <p className="font-display text-xl font-semibold uppercase text-navy-900">Nenhuma notícia encontrada</p>
                <p className="text-mut">Experimente outra categoria ou outra palavra.</p>
                <Btn variant="outline" tone="light" onClick={limpar}>
                  Limpar filtros
                </Btn>
              </>
            ) : (
              <p className="font-display text-xl font-semibold uppercase text-navy-900">Ainda não há notícias publicadas</p>
            )}
          </div>
        )}

        {destaque && (
          <div className="flex flex-col items-center justify-center gap-x-5 gap-y-2.5 text-center text-sm text-mut sm:flex-row">
            <span className="tabular-nums" role="status">
              A mostrar <b>{filtradas.length}</b> de <b>{news.length}</b> notícias
            </span>
            {comFiltros && (
              <button
                type="button"
                onClick={limpar}
                className={`flex items-center gap-1.5 rounded font-semibold underline underline-offset-4 hover:text-navy-900 ${FOCO}`}
              >
                <X size={15} aria-hidden="true" />
                Limpar filtros
              </button>
            )}
          </div>
        )}
      </Wrap>
    </div>
  );
};
