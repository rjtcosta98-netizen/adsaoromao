import React from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { Band, Tag, Title } from '../ui/kit';
import { FOCO_CLARO, dominio, type Marca } from './dados';
import { LogoMarca, tratadoDe, type Medidas } from './logos';
import { useParceiros } from './parceiros';

/** Área ótica, altura e largura máximas do logótipo no mosaico: telemóvel e a partir de md */
const PEQUENO: Medidas = [3400, 52, 134];
const GRANDE: Medidas = [4400, 62, 150];

/*
 * Mosaico branco, porque vários logótipos trazem o fundo branco de origem; os
 * desenhados a branco assentam na cor da marca. Sem logótipo, fica o nome.
 * Com cores forçadas (alto contraste) mantêm as cores, senão o logótipo some.
 */
const Mosaico: React.FC<Marca> = ({ nome, sitio, ficheiro }) => {
  const fundo = tratadoDe(ficheiro)?.fundo;
  const caixa = `relative flex h-[84px] items-center justify-center rounded-lg px-3 md:h-[96px] ${
    fundo ? 'forced-color-adjust-none' : 'bg-white shadow-[inset_0_0_0_1px_#dfe5ef]'
  }`;
  const estilo = fundo ? { backgroundColor: fundo } : undefined;
  const logo = ficheiro ? (
    <LogoMarca nome={nome} imageUrl={ficheiro} pequeno={PEQUENO} grande={GRANDE} className="max-w-full object-contain forced-color-adjust-none" />
  ) : (
    <span className="text-center text-[13.5px] font-semibold leading-snug text-navy-900">{nome}</span>
  );

  if (!sitio)
    return (
      <div title={nome} className={caixa} style={estilo}>
        {logo}
      </div>
    );
  return (
    <a
      href={sitio}
      target="_blank"
      rel="noopener noreferrer"
      title={dominio(sitio)}
      className={`group/logo ${caixa} transition-shadow hover:shadow-[inset_0_0_0_1px_#032d61] ${FOCO_CLARO}`}
      style={estilo}
    >
      {logo}
      <ArrowUpRight
        size={14}
        aria-hidden="true"
        className={`absolute right-2 top-2 transition-colors ${
          fundo ? 'text-white/70 group-hover/logo:text-white' : 'text-mut group-hover/logo:text-navy-900'
        }`}
      />
    </a>
  );
};

/** Lista completa em secções que abrem; fechadas mostram uma linha de pré-visualização */
export const TodosParceiros: React.FC = () => {
  const { marcasCup, apoiosLocais, daEpoca } = useParceiros();
  const grupos: { titulo: string; marcas: Marca[]; aberto?: boolean }[] = [
    { titulo: 'Patrocinadores da ADSR Cup', marcas: marcasCup, aberto: true },
    { titulo: 'Apoios locais', marcas: apoiosLocais },
    { titulo: 'Patrocinadores da época', marcas: daEpoca },
  ];

  return (
    <Band tom="bone" id="todos-os-parceiros">
      <Title>Todos os parceiros</Title>
      <div className="border-b border-[#d3dbe8]">
        {grupos.map(({ titulo, marcas, aberto }) => (
          <details key={titulo} open={aberto} className="group border-t border-[#d3dbe8]">
            <summary
              className={`flex cursor-pointer list-none flex-col gap-1.5 rounded py-[18px] [&::-webkit-details-marker]:hidden ${FOCO_CLARO}`}
            >
              <span className="flex items-center justify-between gap-4">
                <span className="font-display text-[19px] font-semibold uppercase leading-[1.15] text-navy-900">{titulo}</span>
                <span className="flex flex-none items-center gap-2.5">
                  <Tag variant="soft" className="tabular-nums">
                    {marcas.length}
                  </Tag>
                  <ChevronDown
                    size={20}
                    className="-rotate-90 text-navy-900 transition-transform group-open:rotate-0 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </span>
              </span>
              <span aria-hidden="true" className="block truncate text-sm text-mut group-open:hidden">
                {marcas.map((m) => m.nome).join(' · ')}
              </span>
            </summary>
            <ul role="list" className="grid grid-cols-2 gap-2.5 pb-[22px] sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
              {marcas.map(({ nome, sitio, ficheiro }) => (
                <li key={nome}>
                  <Mosaico nome={nome} sitio={sitio} ficheiro={ficheiro} />
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </Band>
  );
};
