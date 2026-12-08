import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Check, MapPin } from 'lucide-react';
import type { NewsItem } from '../../types';
import { LOGO_URL } from '../../constants';
import { CLUBE, ESTADIO, dataCurta, diaLongo, equipasDoJogo, horaCurta, proximos, useJogos } from '../../lib/jogos';
import { ROTA_JOGOS } from '../MatchBar';
import { Btn, Tag, Title } from '../ui/kit';
import { FOCO, ImagemNoticia, rotaNoticia } from './CartaoNoticia';
import { dataTexto } from './datas';
import { limparTexto, nomeCategoria } from './texto';

const Emblema: React.FC<{ nome: string; logo: string | null }> = ({ nome, logo }) =>
  logo ? (
    <img src={logo} alt="" className="h-8 w-8 flex-none object-contain" loading="lazy" />
  ) : (
    <span aria-hidden="true" className="grid h-8 w-8 flex-none place-items-center rounded-full bg-[#dfe6f1] text-[11px] font-bold text-navy-900">
      {nome.trim().charAt(0).toLocaleUpperCase('pt-PT')}
    </span>
  );

/** Próximo jogo dos seniores; sem jogo marcado, o cartão não aparece */
export const ProximoJogo: React.FC = () => {
  const { jogos } = useJogos();
  const jogo = proximos(jogos, 'Seniores')[0];
  if (!jogo) return null;

  const equipas = equipasDoJogo(jogo);
  const hora = horaCurta(jogo.hora);
  const local = jogo.casa ? ESTADIO : 'Fora de casa';

  return (
    <section aria-labelledby="proximo-jogo" className="flex flex-col gap-4 rounded-lg bg-navy-900 p-[22px] text-white">
      <div className="flex items-center justify-between gap-2.5">
        <h2 id="proximo-jogo" className="font-display text-xl font-bold uppercase leading-none">
          Próximo jogo
        </h2>
        <Tag variant={jogo.casa ? 'yellow' : 'soft'} tone="dark">
          {jogo.casa ? 'Em casa' : 'Fora'}
        </Tag>
      </div>
      <ul className="flex flex-col gap-3">
        {equipas.map((nome) => (
          <li key={nome} className="flex items-center gap-3">
            <Emblema nome={nome} logo={nome === CLUBE ? LOGO_URL : jogo.adversario_logo} />
            <span className="font-display text-[19px] font-semibold uppercase leading-tight">{nome}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-1.5 text-sm text-white/[0.82]">
        <span className="flex items-start gap-2">
          <CalendarDays size={16} className="mt-0.5 flex-none" aria-hidden="true" />
          <span className="tabular-nums">
            {diaLongo(jogo.data)}, {dataCurta(jogo.data)}
            {hora && `, ${hora}`}
          </span>
        </span>
        <span className="flex items-start gap-2">
          <MapPin size={16} className="mt-0.5 flex-none" aria-hidden="true" />
          <span>
            {local} · Seniores{jogo.competicao && `, ${jogo.competicao}`}
          </span>
        </span>
      </div>
      <Btn to={ROTA_JOGOS}>Jogos e classificação</Btn>
    </section>
  );
};

const VANTAGENS = ['Entrada livre nos jogos em casa', 'Desconto na mensalidade da formação', 'Rede de parceiros'];

/** Convite para sócio, com as vantagens que a página de sócios anuncia */
export const ConviteSocio: React.FC = () => (
  <section aria-labelledby="convite-socio" className="flex flex-col gap-3.5 rounded-lg border border-line bg-bone p-[22px]">
    <h2 id="convite-socio" className="font-display text-[22px] font-bold uppercase leading-[1.05] text-navy-900">
      Ajuda a formação da ADSR
    </h2>
    <p className="text-[15px] text-mut">A tua quota de 25 € por ano ajuda a formar os nossos jovens atletas.</p>
    <ul className="flex flex-col gap-2 text-[14.5px] text-[#1c2940]">
      {VANTAGENS.map((v) => (
        <li key={v} className="flex items-start gap-2.5">
          <Check size={16} className="mt-0.5 flex-none text-navy-800" aria-hidden="true" />
          {v}
        </li>
      ))}
    </ul>
    <Btn variant="navy" to="/socios">
      Ser sócio por 25 €/ano
    </Btn>
  </section>
);

/** Até três notícias: primeiro da mesma categoria, depois as restantes */
export const MaisNoticias: React.FC<{ atual: NewsItem; ordenadas: NewsItem[] }> = ({ atual, ordenadas }) => {
  const outras = ordenadas.filter((n) => n.id !== atual.id);
  const lista = [...outras.filter((n) => n.category === atual.category), ...outras.filter((n) => n.category !== atual.category)].slice(0, 3);
  if (!lista.length) return null;

  return (
    <section aria-labelledby="mais-noticias" className="flex flex-col gap-4">
      <Title as="h2" id="mais-noticias" className="!mb-1 [&_h2]:!text-[22px] text-navy-900">
        Mais notícias
      </Title>
      <ul className="flex flex-col gap-4">
        {lista.map((n) => (
          <li key={n.id}>
            <Link to={rotaNoticia(n)} className={`group grid grid-cols-[110px_minmax(0,1fr)] items-center gap-4 rounded-md ${FOCO}`}>
              <ImagemNoticia noticia={n} className="aspect-[4/3] rounded-md" />
              <span className="flex flex-col gap-1.5">
                <span className="text-[12.5px] text-mut">
                  {nomeCategoria(n.category)} · {dataTexto(n.date)}
                </span>
                <span className="line-clamp-3 font-display text-[17px] font-semibold uppercase leading-[1.15] text-navy-900 group-hover:underline group-hover:underline-offset-4">
                  {limparTexto(n.title)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};
