import React from 'react';
import { Link } from 'react-router-dom';
import { Band, Tag, Title } from '../ui/kit';
import { useData } from '../../context/DataContext';
import { NEWS_ITEMS } from '../../constants';
import { useConteudo } from '../../lib/conteudo';
import { maisRecentes } from '../noticias/datas';
import type { NewsItem } from '../../types';
import { capitalizar, dataNoticia, limparTitulo } from './util';

/*
 * «Informações do clube» e «Destaques» mostravam as mesmas notícias: fica um
 * só bloco, com a de abertura em grande e as seguintes em lista.
 */
const DESTAQUE = [3, 0, 1, 4, 6];

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900';

// Muitas imagens são cartazes e documentos: mostram-se inteiras sobre navy
const Imagem: React.FC<{ n: NewsItem; className: string }> = ({ n, className }) =>
  n.imageUrl ? (
    <img src={n.imageUrl} alt="" loading="lazy" className={`w-full bg-navy-900 object-contain ${className}`} />
  ) : (
    <div aria-hidden="true" className={`w-full bg-navy-900 ${className}`} />
  );

export const Noticias: React.FC = () => {
  const { news } = useData();
  // As publicadas na gestão entram primeiro, da mais recente; a escolha fixa completa as cinco.
  // Migrada a tabela, as que a semente trouxe das constantes (os mesmos ids) não contam como novas.
  const { noticias, manda } = useConteudo();
  const novas = manda.noticias ? noticias.filter((n) => !NEWS_ITEMS.some((c) => c.id === n.id)) : noticias;
  const escolhidas = DESTAQUE.map((id) => news.find((n) => n.id === id)).filter((n): n is NewsItem => Boolean(n));
  const lista = [...maisRecentes(novas, (n) => n.date).filter((n) => !escolhidas.some((e) => e.id === n.id)), ...escolhidas].slice(
    0,
    DESTAQUE.length,
  );
  if (lista.length === 0) return null;
  const [abertura, ...resto] = lista;

  return (
    <Band tom="white" id="noticias">
      <Title more={{ to: '/noticias', label: 'Ver todas' }}>Notícias</Title>
      <div className="grid gap-11 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Link to={`/noticias/${abertura.id}`} className={`group flex flex-col gap-3.5 rounded-lg ${FOCO}`}>
          <Imagem n={abertura} className="aspect-[16/10] rounded-lg" />
          <span className="flex items-center gap-2.5 text-[13px]">
            <Tag variant="navy">{capitalizar(abertura.category)}</Tag>
            <span className="text-mut">{dataNoticia(abertura.date)}</span>
          </span>
          <h3 className="font-display text-[clamp(24px,2.4vw,32px)] font-bold uppercase leading-[1.08] text-navy-900 [text-wrap:balance] group-hover:underline">
            {limparTitulo(abertura.title)}
          </h3>
        </Link>

        <ul className="flex flex-col gap-[18px]">
          {resto.map((n) => (
            <li key={n.id}>
              <Link to={`/noticias/${n.id}`} className={`group grid grid-cols-[110px_minmax(0,1fr)] items-center gap-4 rounded-md ${FOCO}`}>
                <Imagem n={n} className="aspect-[4/3] rounded-md" />
                <span className="flex flex-col gap-1.5">
                  <span className="text-[12.5px] text-mut">
                    {capitalizar(n.category)} · {dataNoticia(n.date)}
                  </span>
                  <b className="font-display text-[17px] font-semibold uppercase leading-[1.15] text-navy-900 group-hover:underline">
                    {limparTitulo(n.title)}
                  </b>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Band>
  );
};
