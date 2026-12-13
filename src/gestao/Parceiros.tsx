import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, ChevronRight, ImageOff, Plus } from 'lucide-react';
import { urlPublico } from '@/lib/conteudo';
import { listarParceiros } from './dadosParceiros';
import { ESTADOS, avisoDoFim, type EstadoParceiro, type Parceiro } from './parceirosRegras';
import { BASE, Botao, CaixaErro, Ecra, FOCO, hojeIso, ListaACarregar, Opcao, Opcoes, SairTopo, Topo, Vazio } from './ui';

type Vista = 'epoca' | 'cup' | 'todos';

const VISTAS: { valor: Vista; rotulo: string }[] = [
  { valor: 'epoca', rotulo: 'Época' },
  { valor: 'cup', rotulo: 'Cup' },
  { valor: 'todos', rotulo: 'Todos' },
];

// Na época quem tem nível; um parceiro pode estar nas duas
const naVista = (p: Parceiro, vista: Vista) => vista === 'todos' || (vista === 'epoca' ? p.nivel !== null : p.na_cup);

const SELO = 'inline-flex h-6 items-center rounded px-2 text-[11px] font-bold uppercase leading-none tracking-[0.07em]';

const COR_ESTADO: Record<EstadoParceiro, string> = {
  ativo: 'bg-navy-900 text-white',
  por_renovar: 'bg-yellow-400 text-navy-950',
  terminado: 'bg-bone-200 text-[#3d4a63]',
};

/** Logótipo inteiro, sem cortar, na cor de fundo dele */
function Logo({ logo, fundo, apagado }: { logo: string | null; fundo: string | null; apagado: boolean }) {
  if (!logo) {
    return (
      <span className="grid size-[68px] shrink-0 place-items-center rounded-md bg-bone-200 text-[#7d89a0]">
        <ImageOff size={22} aria-hidden="true" />
      </span>
    );
  }
  return (
    <span
      className={`grid size-[68px] shrink-0 place-items-center rounded-md p-1.5 shadow-[inset_0_0_0_1px_#dfe5ef] ${apagado ? 'opacity-50' : ''}`}
      style={{ backgroundColor: fundo ?? '#ffffff' }}
    >
      <img src={urlPublico(logo)} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
    </span>
  );
}

function LinhaParceiro({ parceiro: p, hoje }: { parceiro: Parceiro; hoje: string }) {
  const aviso = avisoDoFim(p.estado, p.privado?.fim ?? null, hoje);
  const fora = p.estado === 'terminado';
  return (
    <li>
      <Link
        to={`${BASE}/parceiros/${p.id}`}
        className={`flex min-h-[88px] items-center gap-3.5 rounded-lg bg-white p-2.5 pr-2 shadow-[inset_0_0_0_1px_#dfe5ef] transition-colors active:bg-bone-100 ${FOCO}`}
      >
        <Logo logo={p.logo} fundo={p.fundo} apagado={fora} />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="line-clamp-2 text-[15.5px] font-semibold leading-snug text-ink">{p.nome}</span>
          <span className="truncate text-[13.5px] text-mut">{p.nivel ?? (p.na_cup ? 'Só na ADSR Cup' : 'Sem nível nem Cup')}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-1.5">
            <span className={`${SELO} ${COR_ESTADO[p.estado]}`}>{ESTADOS.find((e) => e.valor === p.estado)?.rotulo}</span>
            {p.na_cup && <span className={`${SELO} bg-white text-navy-900 shadow-[inset_0_0_0_1px_#032d61]`}>Cup</span>}
            {fora && <span className={`${SELO} bg-[#fbe4e1] text-[#8f1c13]`}>Fora do site</span>}
          </span>
          {aviso && (
            <span className="flex items-center gap-1.5 text-[13px] font-medium leading-snug text-[#8a5a00]">
              <AlertTriangle size={14} aria-hidden="true" className="shrink-0" />
              {aviso}
            </span>
          )}
        </span>
        <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-[#7d89a0]" />
      </Link>
    </li>
  );
}

export function Parceiros() {
  const navegar = useNavigate();
  const [parceiros, setParceiros] = useState<Parceiro[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [vista, setVista] = useState<Vista>('todos');
  const [estado, setEstado] = useState<EstadoParceiro | null>(null);

  const carregar = useCallback(() => {
    setErro(null);
    listarParceiros().then(setParceiros, (e: Error) => setErro(e.message));
  }, []);
  useEffect(carregar, [carregar]);

  const naVistaEscolhida = parceiros?.filter((p) => naVista(p, vista)) ?? [];
  const mostrados = estado ? naVistaEscolhida.filter((p) => p.estado === estado) : naVistaEscolhida;
  const hoje = hojeIso();

  return (
    <Ecra
      topo={<Topo titulo="Parceiros" acao={<SairTopo />} />}
      separadores
      barra={
        <Botao className="w-full" onClick={() => navegar(`${BASE}/parceiros/novo`)}>
          <Plus size={20} aria-hidden="true" />
          Novo parceiro
        </Botao>
      }
    >
      {erro ? (
        <CaixaErro texto={erro} tentar={carregar} />
      ) : !parceiros ? (
        <ListaACarregar rotulo="A carregar os parceiros" />
      ) : !parceiros.length ? (
        <Vazio titulo="Ainda sem parceiros" texto="Junta aqui os patrocinadores e apoios do clube, com o logótipo e o nível de cada um." />
      ) : (
        <>
          <div className="flex flex-col gap-4">
            <Opcoes rotulo="Mostrar">
              {VISTAS.map((v) => (
                <Opcao key={v.valor} ligada={vista === v.valor} onClick={() => setVista(v.valor)}>
                  {v.rotulo}
                </Opcao>
              ))}
            </Opcoes>
            <Opcoes rotulo="Estado" ajuda={estado ? 'Toca outra vez para ver todos.' : undefined}>
              {ESTADOS.map((e) => (
                <Opcao key={e.valor} ligada={estado === e.valor} onClick={() => setEstado(estado === e.valor ? null : e.valor)}>
                  {e.rotulo}
                  <span className="tabular-nums opacity-70">{naVistaEscolhida.filter((p) => p.estado === e.valor).length}</span>
                </Opcao>
              ))}
            </Opcoes>
          </div>
          {mostrados.length ? (
            <ul className="flex flex-col gap-2.5">
              {mostrados.map((p) => (
                <LinhaParceiro key={p.id} parceiro={p} hoje={hoje} />
              ))}
            </ul>
          ) : (
            <p className="text-[14.5px] leading-snug text-mut">Nenhum parceiro com estes filtros.</p>
          )}
          <p className="text-[13.5px] leading-snug text-mut">Os terminados ficam aqui guardados, mas não aparecem no site.</p>
        </>
      )}
    </Ecra>
  );
}
