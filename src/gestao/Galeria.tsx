import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Tag } from '@/components/ui/kit';
import { dataDosDados, urlPublico } from '@/lib/conteudo';
import { capaDoAlbum, criarAlbum, listarAlbuns, type Album, type CamposAlbum } from './dados';
import { BASE, Botao, CaixaErro, Campo, Ecra, Estado, LinhaLista, ListaACarregar, Opcao, Opcoes, SairTopo, Topo, Vazio, hojeIso, useAvisar } from './ui';

// Os escalões das equipas (src/components/equipas/dados.ts), no formato da galeria
const ESCALOES = ['Seniores', 'Sub-19', 'Sub-16', 'Sub-14', 'Sub-12', 'Sub-10', 'Sub-8'];

export const fotografias = (n: number) => (n === 1 ? '1 fotografia' : `${n} fotografias`);

export function Galeria() {
  const navegar = useNavigate();
  const [albuns, setAlbuns] = useState<Album[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(() => {
    setErro(null);
    listarAlbuns().then(setAlbuns, (e: Error) => setErro(e.message));
  }, []);
  useEffect(carregar, [carregar]);

  return (
    <Ecra
      topo={<Topo titulo="Galeria" acao={<SairTopo />} />}
      separadores
      barra={
        <Botao className="w-full" onClick={() => navegar(`${BASE}/galeria/novo`)}>
          <Plus size={20} aria-hidden="true" />
          Novo álbum
        </Botao>
      }
    >
      {erro ? (
        <CaixaErro texto={erro} tentar={carregar} />
      ) : !albuns ? (
        <ListaACarregar rotulo="A carregar os álbuns" />
      ) : !albuns.length ? (
        <Vazio
          titulo="Ainda sem álbuns"
          texto="Os álbuns que já estavam no site continuam lá. Cria aqui o primeiro e junta as fotografias do jogo."
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2.5">
            {albuns.map((a) => {
              const capa = capaDoAlbum(a);
              return (
                <LinhaLista
                  key={a.id}
                  para={`${BASE}/galeria/${a.id}`}
                  imagem={capa ? urlPublico(capa.caminho_mini ?? capa.caminho) : null}
                  titulo={a.subtitulo}
                  detalhe={`${dataDosDados(a.data)} · ${a.titulo}`}
                  estados={
                    <>
                      <Estado ligado={a.publicado} sim="Publicado" nao="Rascunho" />
                      {a.escalao && <Tag variant="soft">{a.escalao}</Tag>}
                      <span className="text-[13px] text-mut">{fotografias(a.fotos.length)}</span>
                    </>
                  }
                />
              );
            })}
          </ul>
          <p className="text-[13.5px] leading-snug text-mut">Os álbuns que já estavam no site continuam lá; aqui ficam os que se criam na gestão.</p>
        </>
      )}
    </Ecra>
  );
}

export type ErrosAlbum = Partial<Record<'titulo' | 'subtitulo' | 'data', string>>;

export function validarAlbum(c: CamposAlbum): ErrosAlbum {
  const erros: ErrosAlbum = {};
  if (!c.titulo.trim()) erros.titulo = 'Escreve a competição ou o nome do evento.';
  if (!c.subtitulo.trim()) erros.subtitulo = 'Escreve o jogo ou uma descrição curta.';
  if (!c.data) erros.data = 'Escolhe a data.';
  return erros;
}

interface FormAlbumProps {
  campos: CamposAlbum;
  mudar: (c: CamposAlbum) => void;
  erros: ErrosAlbum;
}

export function FormAlbum({ campos, mudar, erros }: FormAlbumProps) {
  const escaloes = campos.escalao && !ESCALOES.includes(campos.escalao) ? [...ESCALOES, campos.escalao] : ESCALOES;
  return (
    <div className="flex flex-col gap-5">
      <Campo
        rotulo="Jogo ou descrição"
        value={campos.subtitulo}
        onChange={(e) => mudar({ ...campos, subtitulo: e.target.value })}
        erro={erros.subtitulo}
        ajuda="Num jogo, escreve as duas equipas com «vs»: AD São Romão vs nome do adversário."
        autoCapitalize="sentences"
        maxLength={120}
      />
      <Campo
        rotulo="Competição ou evento"
        value={campos.titulo}
        onChange={(e) => mudar({ ...campos, titulo: e.target.value })}
        erro={erros.titulo}
        ajuda="Aparece por baixo do jogo, na galeria do site."
        autoCapitalize="sentences"
        maxLength={120}
      />
      <Campo
        rotulo="Data"
        type="date"
        value={campos.data}
        onChange={(e) => mudar({ ...campos, data: e.target.value })}
        erro={erros.data}
      />
      <Opcoes rotulo="Escalão">
        <Opcao ligada={!campos.escalao} onClick={() => mudar({ ...campos, escalao: null })}>
          Sem escalão
        </Opcao>
        {escaloes.map((e) => (
          <Opcao key={e} ligada={campos.escalao === e} onClick={() => mudar({ ...campos, escalao: e })}>
            {e}
          </Opcao>
        ))}
      </Opcoes>
    </div>
  );
}

export function NovoAlbum() {
  const navegar = useNavigate();
  const avisar = useAvisar();
  const [campos, setCampos] = useState<CamposAlbum>({ titulo: '', subtitulo: '', data: hojeIso(), escalao: null });
  const [erros, setErros] = useState<ErrosAlbum>({});
  const [erro, setErro] = useState<string | null>(null);
  const [aCriar, setACriar] = useState(false);

  const criar = async () => {
    const encontrados = validarAlbum(campos);
    setErros(encontrados);
    if (Object.keys(encontrados).length) return;
    setErro(null);
    setACriar(true);
    try {
      const id = await criarAlbum({ ...campos, titulo: campos.titulo.trim(), subtitulo: campos.subtitulo.trim() });
      avisar('Álbum criado. Junta as fotografias.');
      navegar(`${BASE}/galeria/${id}`, { replace: true });
    } catch (e) {
      setErro((e as Error).message);
      setACriar(false);
    }
  };

  return (
    <Ecra
      topo={<Topo titulo="Novo álbum" voltar={{ rotulo: 'Voltar à galeria', onClick: () => navegar(`${BASE}/galeria`) }} />}
      barra={
        <Botao className="w-full" onClick={criar} aEsperar={aCriar && 'A criar…'}>
          Criar e juntar fotografias
        </Botao>
      }
    >
      <p className="text-[15px] leading-snug text-mut">O álbum fica em rascunho até o publicares. Primeiro os dados, depois as fotografias.</p>
      {erro && <CaixaErro texto={erro} />}
      <FormAlbum
        campos={campos}
        mudar={(c) => {
          setCampos(c);
          // Depois do primeiro aviso, cada erro sai assim que o campo fica certo
          if (Object.keys(erros).length) setErros(validarAlbum(c));
        }}
        erros={erros}
      />
    </Ecra>
  );
}
