import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { precoTexto, urlPublico } from '@/lib/conteudo';
import { listarProdutos, type Produto } from './dados';
import { BASE, Botao, CaixaErro, Ecra, Estado, LinhaLista, ListaACarregar, SairTopo, Topo, Vazio } from './ui';

export function Loja() {
  const navegar = useNavigate();
  const [produtos, setProdutos] = useState<Produto[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(() => {
    setErro(null);
    listarProdutos().then(setProdutos, (e: Error) => setErro(e.message));
  }, []);
  useEffect(carregar, [carregar]);

  return (
    <Ecra
      topo={<Topo titulo="Loja" acao={<SairTopo />} />}
      separadores
      barra={
        <Botao className="w-full" onClick={() => navegar(`${BASE}/loja/nova`)}>
          <Plus size={20} aria-hidden="true" />
          Nova peça
        </Botao>
      }
    >
      {erro ? (
        <CaixaErro texto={erro} tentar={carregar} />
      ) : !produtos ? (
        <ListaACarregar rotulo="A carregar as peças" />
      ) : !produtos.length ? (
        <Vazio
          titulo="Ainda sem peças"
          texto="As peças que já estavam na loja continuam lá. Junta aqui a próxima: só aparece quando a puseres visível."
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2.5">
            {produtos.map((p) => (
              <LinhaLista
                key={p.id}
                para={`${BASE}/loja/${p.id}`}
                imagem={p.fotos[0] ? urlPublico(p.fotos[0]) : null}
                titulo={p.nome}
                detalhe={precoTexto(p.preco)}
                estados={
                  <>
                    <Estado ligado={p.visivel} sim="Visível" nao="Oculta" />
                    {p.esgotado && (
                      <span className="inline-flex h-6 items-center rounded bg-[#fbe4e1] px-2 text-[11px] font-bold uppercase leading-none tracking-[0.07em] text-[#8f1c13]">
                        Esgotada
                      </span>
                    )}
                  </>
                }
              />
            ))}
          </ul>
          <p className="text-[13.5px] leading-snug text-mut">As peças que já estavam na loja continuam lá; aqui ficam as que se juntam na gestão.</p>
        </>
      )}
    </Ecra>
  );
}
