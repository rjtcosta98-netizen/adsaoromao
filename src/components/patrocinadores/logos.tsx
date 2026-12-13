import React from 'react';

export interface Tratado {
  /** O ficheiro tratado: é por ele que LogoMarca encontra o tratamento */
  src: string;
  w: number;
  h: number;
  /** Os símbolos altos pesam mais à vista: encolhem um pouco */
  peso?: number;
  /** Logótipo branco pintado na cor da marca */
  cor?: string;
  /** Logótipo desenhado a branco: no mosaico assenta sobre a cor da marca */
  fundo?: string;
}

/*
 * Logótipos tratados para fundo claro: recortados e com o fundo transparente,
 * sem redesenhar nada. O da Climahotel é só o símbolo; o nome fica no alt.
 * Indexado pelo nome porque a semente (scripts/semente) liga cada marca ao seu
 * ficheiro; o site procura pelo ficheiro, e um logótipo novo da gestão, que não
 * está aqui, leva o tratamento por defeito.
 *
 * Os da ADSR Cup vêm de public/images/patrocinadoresadsrcup, recortados ao
 * conteúdo. Os que lá tinham fundo branco mantêm-no: só assentam em branco.
 */
export const TRATADOS: Record<string, Tratado> = {
  'Element Group - Solutions': { src: '/images/patrocinadores/element-group.png', w: 648, h: 171 },
  'FDM CARTERET, NJ': { src: '/images/patrocinadores/fdm.png', w: 460, h: 178 },
  'CDT Equipamentos': { src: '/images/rdt.svg', w: 480, h: 160.9 },
  'Alves Bandeira': { src: '/images/patrocinadores/alves-bandeira.png', w: 360, h: 203, cor: '#002262' },
  Climahotel: { src: '/images/patrocinadores/climahotel.png', w: 128, h: 180, peso: 0.8 },
  'Junta de Freguesia de S. Romão': { src: '/images/patrocinadores/junta-sao-romao.png', w: 169, h: 180, peso: 0.9 },
  'Município de Seia': { src: '/images/patrocinadores/municipio-seia.png', w: 137, h: 180, peso: 0.9 },
  'Solar do Mimo': { src: '/images/patrocinadores/solar-do-mimo.png', w: 460, h: 79 },
  'Escola Evaristo Nogueira': { src: '/images/patrocinadores/escola-evaristo-nogueira.png', w: 279, h: 180, peso: 0.95 },
  'Bombeiros Voluntários São Romão': { src: '/images/patrocinadores/bombeiros-sao-romao.png', w: 162, h: 180, peso: 0.76 },
  'Agrupamento Escolas de Seia': { src: '/images/patrocinadores/agrupamento-seia.png', w: 460, h: 118 },
  'Jornal Santa Marinha': { src: '/images/patrocinadores/jornal-santa-marinha.png', w: 294, h: 99 },

  // ADSR Cup, com os nomes da lista da página
  'Element Group - Soluções Digitais': { src: '/images/patrocinadores/element-group.png', w: 648, h: 171 },
  'Mota e Mota - Santa Eulália': { src: '/images/patrocinadores/mota-e-mota.png', w: 227, h: 180 },
  'Matias Nature': { src: '/images/patrocinadores/matias-nature.png', w: 194, h: 180 },
  'Cabeça da Velha - Restaurante': { src: '/images/patrocinadores/cabeca-da-velha.png', w: 262, h: 180, peso: 0.85 },
  'Casa Albuquerque': { src: '/images/patrocinadores/casa-albuquerque.png', w: 335, h: 180 },
  'Padeirinhas da Estrela': { src: '/images/patrocinadores/padeirinhas-da-estrela.png', w: 173, h: 180 },
  'Radar da Sorte - Lotarias e Jogos, LDA': { src: '/images/patrocinadores/radar-da-sorte.png', w: 179, h: 180, peso: 0.9 },
  'Clínica de Fisioterapia - Daniela Abreu': { src: '/images/patrocinadores/daniela-abreu.png', w: 339, h: 164 },
  'Ricky - Música e Animação': { src: '/images/patrocinadores/ricky.png', w: 128, h: 180 },
  Maquiseia: { src: '/images/patrocinadores/maquiseia.png', w: 316, h: 180 },
  'Montês Gin': { src: '/images/patrocinadores/montes-gin.png', w: 192, h: 180 },
  'Beijo gelado': { src: '/images/patrocinadores/beijo-gelado.png', w: 160, h: 180, peso: 0.9 },
  'Ricardo Mota Félix - Mecânica Auto': { src: '/images/patrocinadores/ricardo-mota-felix.png', w: 203, h: 180, peso: 0.85 },
  'Armando Pereira': { src: '/images/patrocinadores/armando-pereira.png', w: 443, h: 48 },
  'Grupo Martinauto': { src: '/images/patrocinadores/grupo-martinauto.png', w: 460, h: 40, fundo: '#009ed4' },
  'VISOR - Estúdios fotógrafos': { src: '/images/patrocinadores/visor.png', w: 220, h: 180 },
  'Intermarché - São Romão': { src: '/images/patrocinadores/intermarche-sao-romao.png', w: 96, h: 60 },
  'Garcia & Gouveia - Serralharia Civil': { src: '/images/patrocinadores/garcia-e-gouveia.png', w: 460, h: 146 },
  'EXPLISEIA - Centro de Explicações': { src: '/images/patrocinadores/expliseia.png', w: 351, h: 80 },
};

const POR_FICHEIRO = new Map(Object.values(TRATADOS).map((t) => [t.src, t]));

/** O tratamento do logótipo com este ficheiro, se o houver */
export const tratadoDe = (ficheiro?: string) => (ficheiro ? POR_FICHEIRO.get(ficheiro) : undefined);

/** Área ótica, altura e largura máximas */
export type Medidas = [number, number, number];

/** A mesma área para todos, para um logótipo largo não esmagar um símbolo */
const medida = (r: number, peso: number, [area, maxH, maxW]: Medidas) => {
  let h = Math.min(Math.sqrt((area * peso) / r), maxH);
  let w = h * r;
  if (w > maxW) {
    w = maxW;
    h = w / r;
  }
  return [Math.round(w), Math.round(h)];
};

interface LogoMarcaProps {
  nome: string;
  imageUrl?: string;
  /** Medidas no telemóvel e a partir de md */
  pequeno: Medidas;
  grande: Medidas;
  className?: string;
}

/** O logótipo tratado no tamanho da sua área ótica; cresce um pouco com o rato por cima de `group/logo` */
export const LogoMarca: React.FC<LogoMarcaProps> = ({ nome, imageUrl: src, pequeno, grande, className = '' }) => {
  const t = tratadoDe(src);
  if (!src) return <span className="whitespace-nowrap font-display text-lg font-semibold uppercase text-navy-900">{nome}</span>;
  if (!t) return <img src={src} alt={nome} loading="lazy" className="h-12 w-auto max-w-[150px] object-contain" />;

  const r = t.w / t.h;
  const [wm, hm] = medida(r, t.peso ?? 1, pequeno);
  const [w, h] = medida(r, t.peso ?? 1, grande);
  const tamanho = { '--w': `${wm}px`, '--h': `${hm}px`, '--w-md': `${w}px`, '--h-md': `${h}px` } as React.CSSProperties;
  const classe = `block h-[var(--h)] w-[var(--w)] flex-none transition-transform duration-[250ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover/logo:scale-105 motion-reduce:transition-none md:h-[var(--h-md)] md:w-[var(--w-md)]${className ? ` ${className}` : ''}`;

  if (t.cor) {
    const mascara = `url("${src}") center / contain no-repeat`;
    return (
      <span
        role="img"
        aria-label={nome}
        className={classe}
        style={{ ...tamanho, backgroundColor: t.cor, WebkitMask: mascara, mask: mascara }}
      />
    );
  }
  return <img src={src} alt={nome} width={w} height={h} loading="lazy" decoding="async" className={classe} style={tamanho} />;
};
