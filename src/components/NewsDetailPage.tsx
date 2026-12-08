import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Clock, Download } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Band, Btn, Tag, Wrap } from './ui/kit';
import { FOCO, rotaNoticia } from './noticias/CartaoNoticia';
import { ConviteSocio, MaisNoticias, ProximoJogo } from './noticias/LateralNoticia';
import { PartilhaNoticia } from './noticias/PartilhaNoticia';
import { dataTexto, maisRecentes } from './noticias/datas';
import { limparTexto, minutosLeitura, nomeCategoria, paragrafos } from './noticias/texto';

interface NewsDetailPageProps {
  newsId: number;
  onNavigate: (page: string, id?: number) => void;
}

const comparavel = (t: string) => t.replace(/\s+/g, ' ').trim().toLowerCase();

export const NewsDetailPage: React.FC<NewsDetailPageProps> = ({ newsId }) => {
  const { news: noticias, aCarregarConteudo } = useData();
  const ordenadas = useMemo(() => maisRecentes(noticias, (n) => n.date), [noticias]);
  const news = noticias.find((item) => item.id === newsId);

  // Dynamically update document <title> and OG meta tags for client-side navigation
  useEffect(() => {
    if (!news) return;

    const pageUrl = `https://www.adsaoromao.pt/noticias/${newsId}`;
    const originalTitle = document.title;

    document.title = `${news.title} | AD São Romão`;

    const setMeta = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('property', property);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('og:title', news.title);
    setMeta('og:description', news.excerpt.substring(0, 200));
    setMeta('og:image', news.imageUrl);
    setMeta('og:url', pageUrl);
    setMeta('og:type', 'article');

    return () => {
      document.title = originalTitle;
      setMeta('og:title', 'AD São Romão - Juntos e Fortes');
      setMeta('og:description', 'Associação Desportiva São Romão. 60+ anos de história, paixão e dedicação ao futebol português.');
      setMeta('og:image', 'https://ik.imagekit.io/elementgroup/ADSR/ADSR%20.jpeg');
      setMeta('og:url', 'https://www.adsaoromao.pt');
      setMeta('og:type', 'website');
    };
  }, [news, newsId]);

  // Uma notícia da gestão ainda pode estar a chegar: espera antes de dizer que não existe
  if (!news && aCarregarConteudo) {
    return <div role="status" aria-label="A carregar a notícia" className="min-h-[50vh] bg-bone" />;
  }

  if (!news) {
    return (
      <Band tom="bone" inner="flex min-h-[50vh] flex-col items-center justify-center gap-5 text-center">
        <h1 className="font-display text-[clamp(30px,4vw,44px)] font-bold uppercase leading-none text-navy-900">Notícia não encontrada</h1>
        <p className="max-w-[48ch] text-mut">Esta notícia já não está publicada ou a ligação está incompleta.</p>
        <Btn variant="navy" to="/noticias">
          <ArrowLeft size={16} aria-hidden="true" />
          Voltar às notícias
        </Btn>
      </Band>
    );
  }

  const titulo = limparTexto(news.title);
  const resumo = limparTexto(news.excerpt);
  const corpo = paragrafos(news.content ?? '');
  // O resumo só abre o texto quando o corpo não o repete
  const inicioResumo = comparavel(resumo).slice(0, 60).replace(/[\s.,;:!?]+$/, '');
  const repete = !inicioResumo || comparavel(corpo.join(' ')).includes(inicioResumo);
  const texto = corpo.length ? (repete ? corpo : [resumo, ...corpo]) : paragrafos(news.excerpt);
  const minutos = minutosLeitura(texto.join(' '));

  const i = ordenadas.findIndex((n) => n.id === news.id);
  const anterior = ordenadas[i + 1];
  const seguinte = i > 0 ? ordenadas[i - 1] : undefined;

  return (
    <div className="bg-white text-ink">
      <Wrap className="pb-14 pt-8 md:pb-20 md:pt-10">
        <Link
          to="/noticias"
          className={`flex w-fit items-center gap-2 rounded text-sm font-semibold text-navy-800 hover:text-navy-900 ${FOCO}`}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Todas as notícias
        </Link>

        <div className="mt-7 grid gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14">
          <article className="flex min-w-0 flex-col gap-9">
            <header className="flex flex-col gap-5">
              <h1 className="max-w-[24ch] break-words font-display text-[clamp(34px,4.4vw,56px)] font-bold uppercase leading-[1.02] text-navy-900">
                {titulo}
              </h1>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm text-mut">
                <Tag variant="navy">{nomeCategoria(news.category)}</Tag>
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={16} aria-hidden="true" />
                  <span className="tabular-nums">{dataTexto(news.date)}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock size={16} aria-hidden="true" />
                  <span className="tabular-nums">{minutos} min de leitura</span>
                </span>
              </div>
            </header>

            <figure className="flex w-full max-w-[460px] flex-col gap-3 rounded-lg bg-navy-900 p-[clamp(14px,2.4vw,24px)] shadow-[0_18px_44px_rgba(3,45,97,0.22)]">
              <img src={news.imageUrl} alt={titulo} className="h-auto w-full rounded-md object-contain" />
              <figcaption className="flex justify-end">
                <a
                  href={news.imageUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-1.5 rounded text-[13px] font-semibold text-white/[0.86] hover:text-white hover:underline hover:underline-offset-4 ${FOCO}`}
                >
                  <Download size={15} aria-hidden="true" />
                  Descarregar imagem
                </a>
              </figcaption>
            </figure>

            <div className="flex max-w-[66ch] flex-col gap-5 text-[#1c2940]">
              {texto.map((p, n) => (
                <p
                  key={n}
                  className={
                    n === 0
                      ? 'whitespace-pre-line text-[clamp(19px,2vw,21px)] font-medium leading-[1.55]'
                      : 'whitespace-pre-line text-[17px] leading-[1.7] md:text-lg'
                  }
                >
                  {p}
                </p>
              ))}
            </div>

            {news.contentImageUrl && news.contentImageUrl !== news.imageUrl && (
              <img
                src={news.contentImageUrl}
                alt={`${titulo}, imagem do texto`}
                loading="lazy"
                className="h-auto w-full max-w-[720px] rounded-lg border border-line"
              />
            )}

            {news.images?.map((url, n) => (
              <img
                key={url}
                src={url}
                alt={`${titulo}, imagem ${n + 2}`}
                loading="lazy"
                className="h-auto w-full max-w-[720px] rounded-lg border border-line"
              />
            ))}

            <PartilhaNoticia noticia={news} />

            {(anterior || seguinte) && (
              <nav aria-label="Notícia anterior e seguinte" className="grid gap-3 sm:grid-cols-2">
                {anterior && (
                  <Link
                    to={rotaNoticia(anterior)}
                    className={`flex flex-col gap-2 rounded-lg border border-line p-[18px] transition-colors hover:border-navy-900 ${FOCO}`}
                  >
                    <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-mut">
                      <ArrowLeft size={14} aria-hidden="true" />
                      Notícia anterior
                    </span>
                    <span className="line-clamp-2 font-display text-[17px] font-semibold uppercase leading-[1.15] text-navy-900">
                      {limparTexto(anterior.title)}
                    </span>
                  </Link>
                )}
                {seguinte && (
                  <Link
                    to={rotaNoticia(seguinte)}
                    className={`flex flex-col gap-2 rounded-lg border border-line p-[18px] transition-colors hover:border-navy-900 sm:col-start-2 sm:items-end sm:text-right ${FOCO}`}
                  >
                    <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-mut">
                      Notícia seguinte
                      <ArrowRight size={14} aria-hidden="true" />
                    </span>
                    <span className="line-clamp-2 font-display text-[17px] font-semibold uppercase leading-[1.15] text-navy-900">
                      {limparTexto(seguinte.title)}
                    </span>
                  </Link>
                )}
              </nav>
            )}

            <div className="flex flex-wrap gap-3">
              <Btn variant="navy" to="/noticias">
                Ver todas as notícias
              </Btn>
              <Btn variant="outline" tone="light" to="/">
                Página inicial
              </Btn>
            </div>
          </article>

          <aside aria-label="Mais do clube" className="flex min-w-0 flex-col gap-6">
            <ProximoJogo />
            <ConviteSocio />
            <MaisNoticias atual={news} ordenadas={ordenadas} />
          </aside>
        </div>
      </Wrap>
    </div>
  );
};
