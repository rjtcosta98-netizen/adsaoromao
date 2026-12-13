import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { PAGINAS, type Pagina } from './esquemas';
import { BASE, Ecra, FOCO, SairTopo, Seccao, Topo } from './ui';

const GRUPOS: Pagina['grupo'][] = ['Vídeos', 'Equipas', 'Clube', 'ADSR Cup'];

/** As outras partes do site que se mudam na gestão, cada uma no seu editor */
export function Mais() {
  const paginas = Object.entries(PAGINAS);
  return (
    <Ecra topo={<Topo titulo="Mais" acao={<SairTopo />} />} separadores>
      {GRUPOS.map((grupo) => (
        <Seccao key={grupo} titulo={grupo}>
          <ul className="flex flex-col gap-2.5">
            {paginas
              .filter(([, p]) => p.grupo === grupo)
              .map(([chave, p]) => (
                <li key={chave}>
                  <Link
                    to={`${BASE}/mais/${encodeURIComponent(chave)}`}
                    className={`flex min-h-[64px] items-center gap-3 rounded-lg bg-white p-3 pl-4 pr-2 shadow-[inset_0_0_0_1px_#dfe5ef] transition-colors active:bg-bone-100 ${FOCO}`}
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-[15.5px] font-semibold leading-snug text-ink">{p.titulo}</span>
                      <span className="text-[13.5px] leading-snug text-mut">{p.detalhe}</span>
                    </span>
                    <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-[#7d89a0]" />
                  </Link>
                </li>
              ))}
          </ul>
        </Seccao>
      ))}
    </Ecra>
  );
}
