import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { dataDosDados, urlPublico } from '@/lib/conteudo';
import { nomeCategoria } from '@/components/noticias/texto';
import { listarNoticias, type Noticia } from './dados';
import { BASE, Botao, CaixaErro, Ecra, Estado, LinhaLista, ListaACarregar, SairTopo, Topo, Vazio } from './ui';

export function Noticias() {
  const navegar = useNavigate();
  const [noticias, setNoticias] = useState<Noticia[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(() => {
    setErro(null);
    listarNoticias().then(setNoticias, (e: Error) => setErro(e.message));
  }, []);
  useEffect(carregar, [carregar]);

  return (
    <Ecra
      topo={<Topo titulo="Notícias" acao={<SairTopo />} />}
      separadores
      barra={
        <Botao className="w-full" onClick={() => navegar(`${BASE}/noticias/nova`)}>
          <Plus size={20} aria-hidden="true" />
          Nova notícia
        </Botao>
      }
    >
      {erro ? (
        <CaixaErro texto={erro} tentar={carregar} />
      ) : !noticias ? (
        <ListaACarregar rotulo="A carregar as notícias" />
      ) : !noticias.length ? (
        <Vazio
          titulo="Ainda sem notícias"
          texto="As notícias que já estavam no site continuam lá. Escreve aqui a próxima: fica em rascunho até a publicares."
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2.5">
            {noticias.map((n) => (
              <LinhaLista
                key={n.id}
                para={`${BASE}/noticias/${n.id}`}
                imagem={n.fotos[0] ? urlPublico(n.fotos[0]) : null}
                titulo={n.titulo}
                detalhe={`${nomeCategoria(n.categoria)} · ${dataDosDados(n.data)}`}
                estados={<Estado ligado={n.publicada} sim="Publicada" nao="Rascunho" />}
              />
            ))}
          </ul>
          <p className="text-[13.5px] leading-snug text-mut">As notícias que já estavam no site continuam lá; aqui ficam as que se escrevem na gestão.</p>
        </>
      )}
    </Ecra>
  );
}
