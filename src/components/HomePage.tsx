import React from 'react';
import { LivestreamSection } from './LivestreamSection';
import { LIVESTREAM_CONFIG } from '../constants';
import { useJogos } from '../lib/jogos';
import { DiaDeJogo } from './inicio/DiaDeJogo';
import { Jornada } from './inicio/Jornada';
import { Classificacao } from './inicio/Classificacao';
import { Noticias } from './inicio/Noticias';
import { Galeria } from './inicio/Galeria';
import { Formacao } from './inicio/Formacao';
import { Socios } from './inicio/Socios';
import { AnuncioCup } from './inicio/AnuncioCup';
import { Loja } from './inicio/Loja';
import { Legado } from './inicio/Legado';

interface HomePageProps {
  onNavigate: (page: string, id?: number) => void;
}

/*
 * Início «Dia de jogo primeiro»: o próximo jogo dos seniores abre a página e
 * segue-se a jornada de todos os escalões. As ligações usam rotas (Link), por
 * isso o `onNavigate` fica só pela assinatura que o App.tsx passa. Os
 * parceiros não se repetem aqui: o rodapé já os mostra.
 */
export const HomePage: React.FC<HomePageProps> = () => {
  const { jogos, aCarregar, erro } = useJogos();

  return (
    <div className="relative">
      <DiaDeJogo jogos={jogos} aCarregar={aCarregar} erro={erro} transmissao={LIVESTREAM_CONFIG.enabled} />
      {LIVESTREAM_CONFIG.enabled && (
        <div id="transmissao">
          <LivestreamSection />
        </div>
      )}
      <Jornada jogos={jogos} aCarregar={aCarregar} erro={erro} />
      <Classificacao jogos={jogos} aCarregarJogos={aCarregar} erroJogos={erro} />
      <Noticias />
      <Galeria />
      <Formacao />
      <Socios />
      <AnuncioCup />
      <Loja />
      <Legado />
    </div>
  );
};
