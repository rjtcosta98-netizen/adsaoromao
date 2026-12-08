import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { nomeCategoria } from '@/components/noticias/texto';
import { apagarNoticia, guardarNoticia, lerNoticia, type CamposNoticia, type Noticia } from './dados';
import { FotosDoItem, useFotosDoItem } from './FotosItem';
import { AreaTexto, BASE, Botao, CaixaErro, Campo, Confirmar, Ecra, Estado, FOCO, Interruptor, Opcao, Opcoes, Seccao, Topo, hojeIso, useAvisar } from './ui';

// As categorias das notícias que já estão no site
const CATEGORIAS = ['CLUBE', 'EVENTO', 'RENOVAÇÃO'];

type Campos = Omit<CamposNoticia, 'fotos'>;
type Erros = Partial<Record<'titulo' | 'categoria' | 'data' | 'texto' | 'fotos', string>>;

const camposDe = (n: Noticia): Campos => ({ titulo: n.titulo, categoria: n.categoria, data: n.data, texto: n.texto, publicada: n.publicada });

const iguais = (a: Campos, b: Campos) =>
  a.titulo === b.titulo && a.categoria === b.categoria && a.data === b.data && a.texto === b.texto && a.publicada === b.publicada;

export function NoticiaEditor() {
  const { id: param } = useParams();
  const nova = param === undefined;
  const id = Number(param);
  const navegar = useNavigate();
  const avisar = useAvisar();
  const fotos = useFotosDoItem('noticias');
  const { iniciar } = fotos;

  const [guardada, setGuardada] = useState<Noticia | null>(null);
  const [base, setBase] = useState<Campos | null>(nova ? { titulo: '', categoria: 'CLUBE', data: hojeIso(), texto: '', publicada: false } : null);
  const [campos, setCampos] = useState<Campos | null>(base);
  const [outra, setOutra] = useState(false);
  const [erroLeitura, setErroLeitura] = useState<string | null>(null);
  const [erros, setErros] = useState<Erros>({});
  const [ocupado, setOcupado] = useState<string | false>(false);
  const [pergunta, setPergunta] = useState<'apagar' | 'sair' | null>(null);

  const carregar = useCallback(() => {
    if (nova) return;
    if (!Number.isInteger(id)) {
      setErroLeitura('Esta notícia não existe. Volta às notícias.');
      return;
    }
    setErroLeitura(null);
    lerNoticia(id).then(
      (n) => {
        setGuardada(n);
        setBase(camposDe(n));
        setCampos(camposDe(n));
        setOutra(!CATEGORIAS.includes(n.categoria));
        iniciar(n.fotos);
      },
      (e: Error) => setErroLeitura(e.message),
    );
  }, [nova, id, iniciar]);
  useEffect(carregar, [carregar]);

  const sair = () => navegar(`${BASE}/noticias`);
  const mudou = !!campos && !!base && (!iguais(campos, base) || fotos.mudaram);
  const pedirSaida = () => (mudou || fotos.fila.aTrabalhar ? setPergunta('sair') : sair());

  if (erroLeitura || !campos || !base) {
    return (
      <Ecra topo={<Topo titulo="Notícia" voltar={{ rotulo: 'Voltar às notícias', onClick: sair }} />}>
        {erroLeitura ? (
          <CaixaErro texto={erroLeitura} tentar={Number.isInteger(id) ? carregar : undefined} />
        ) : (
          <div role="status" aria-label="A carregar a notícia" className="flex flex-col gap-4">
            <div className="h-12 rounded-lg bg-bone-200 motion-safe:animate-pulse" />
            <div className="h-[220px] rounded-lg bg-bone-200 motion-safe:animate-pulse" />
          </div>
        )}
      </Ecra>
    );
  }

  const mudar = (m: Partial<Campos>) => {
    setCampos({ ...campos, ...m });
    // Quem mexe num campo deixa de ver o erro dele
    setErros((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in m))));
  };

  const guardar = async () => {
    const limpos: Campos = {
      ...campos,
      titulo: campos.titulo.trim(),
      categoria: campos.categoria.trim().toLocaleUpperCase('pt-PT'),
      texto: campos.texto.trim(),
    };
    const encontrados: Erros = {};
    if (!limpos.titulo) encontrados.titulo = 'Escreve o título.';
    if (!limpos.categoria) encontrados.categoria = 'Escreve o nome da categoria.';
    if (!limpos.data) encontrados.data = 'Escolhe a data.';
    if (fotos.fila.falhadas) encontrados.fotos = 'Há fotografias que não subiram: toca nelas para repetir ou desistir.';
    if (limpos.publicada) {
      if (!limpos.texto) encontrados.texto = 'Para publicar, escreve o texto da notícia.';
      if (!fotos.caminhos.length && !encontrados.fotos) encontrados.fotos = 'Para publicar, junta pelo menos uma fotografia: a primeira é a capa.';
    }
    setErros(encontrados);
    if (Object.keys(encontrados).length) {
      avisar('Falta corrigir o que está assinalado a vermelho.', true);
      return;
    }

    setOcupado('A guardar…');
    try {
      const n = await fotos.guardar(() => guardarNoticia(guardada?.id ?? null, { ...limpos, fotos: fotos.caminhos }));
      avisar(
        n.publicada && !guardada?.publicada
          ? 'Notícia publicada. Já aparece no site.'
          : !n.publicada && guardada?.publicada
            ? 'Notícia escondida. Saiu do site.'
            : n.publicada
              ? 'Notícia guardada. O site já mostra a versão nova.'
              : 'Rascunho guardado.',
      );
      // Saiu do editor enquanto gravava: o aviso chega, mas não se volta para trás
      if (!fotos.naPagina()) return;
      setGuardada(n);
      setBase(camposDe(n));
      setCampos(camposDe(n));
      if (nova) navegar(`${BASE}/noticias/${n.id}`, { replace: true });
    } catch (e) {
      avisar((e as Error).message, true);
    } finally {
      setOcupado(false);
    }
  };

  const apagar = async () => {
    if (!guardada) return;
    setOcupado('A apagar…');
    try {
      await apagarNoticia(guardada);
      avisar('Notícia apagada.');
      navegar(`${BASE}/noticias`, { replace: true });
    } catch (e) {
      avisar((e as Error).message, true);
      setOcupado(false);
    }
  };

  const aSubir = fotos.fila.aTrabalhar;
  const publicar = campos.publicada && !guardada?.publicada;

  return (
    <Ecra
      topo={<Topo titulo={nova ? 'Nova notícia' : 'Notícia'} voltar={{ rotulo: 'Voltar às notícias', onClick: pedirSaida }} />}
      barra={
        <Botao
          className="w-full"
          onClick={guardar}
          disabled={(!mudou && !nova) || aSubir}
          aEsperar={(ocupado === 'A guardar…' && ocupado) || (aSubir && 'A enviar fotografias…')}
        >
          {!mudou && !nova ? 'Tudo guardado' : publicar ? 'Guardar e publicar' : 'Guardar'}
        </Botao>
      }
    >
      {guardada && (
        <div className="flex items-center gap-2.5 rounded-lg bg-white p-3 pl-4 shadow-[inset_0_0_0_1px_#dfe5ef]">
          <Estado ligado={guardada.publicada} sim="Publicada" nao="Rascunho" />
          <span className="min-w-0 flex-1 text-[14.5px] leading-snug text-mut">
            {guardada.publicada ? 'Está no site.' : 'Ainda não aparece no site.'}
          </span>
          {guardada.publicada && (
            <a
              href={`/noticias/${guardada.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[14px] font-semibold text-navy-900 hover:bg-navy-900/5 ${FOCO}`}
            >
              <ExternalLink size={17} aria-hidden="true" />
              Ver no site
            </a>
          )}
        </div>
      )}

      <div className="flex flex-col gap-5">
        <Campo
          rotulo="Título"
          value={campos.titulo}
          onChange={(e) => mudar({ titulo: e.target.value })}
          erro={erros.titulo}
          autoCapitalize="sentences"
          maxLength={160}
        />
        <Opcoes rotulo="Categoria">
          {CATEGORIAS.map((c) => (
            <Opcao
              key={c}
              ligada={!outra && campos.categoria === c}
              onClick={() => {
                setOutra(false);
                mudar({ categoria: c });
              }}
            >
              {nomeCategoria(c)}
            </Opcao>
          ))}
          <Opcao
            ligada={outra}
            onClick={() => {
              setOutra(true);
              if (CATEGORIAS.includes(campos.categoria)) mudar({ categoria: '' });
            }}
          >
            Outra
          </Opcao>
        </Opcoes>
        {outra && (
          <Campo
            rotulo="Nome da categoria"
            value={campos.categoria}
            onChange={(e) => mudar({ categoria: e.target.value })}
            erro={erros.categoria}
            ajuda="Aparece na etiqueta da notícia e nos filtros do site."
            autoCapitalize="words"
            maxLength={30}
          />
        )}
        <Campo rotulo="Data" type="date" value={campos.data} onChange={(e) => mudar({ data: e.target.value })} erro={erros.data} />
      </div>

      <FotosDoItem
        estado={fotos}
        primeira="Capa"
        ajuda="A primeira é a capa, no cartão e no topo da notícia. As outras aparecem por baixo do texto."
        erro={erros.fotos}
      />

      <Seccao titulo="Texto">
        <AreaTexto
          rotulo="Texto da notícia"
          value={campos.texto}
          onChange={(e) => mudar({ texto: e.target.value })}
          erro={erros.texto}
          ajuda="Deixa uma linha em branco entre parágrafos. O primeiro parágrafo é o resumo que aparece no cartão."
          autoCapitalize="sentences"
        />
      </Seccao>

      <Seccao titulo="No site">
        <Interruptor
          rotulo="Publicada"
          descricao={
            campos.publicada
              ? 'Aparece nas notícias e na página inicial depois de guardares.'
              : 'Fica em rascunho: só se vê aqui na gestão.'
          }
          ligado={campos.publicada}
          onChange={(publicada) => mudar({ publicada })}
        />
      </Seccao>

      {guardada && (
        <Botao variante="perigoSuave" onClick={() => setPergunta('apagar')} disabled={aSubir || !!ocupado}>
          Apagar notícia
        </Botao>
      )}

      <Confirmar
        aberta={pergunta === 'apagar'}
        titulo="Apagar a notícia?"
        texto={`«${guardada?.titulo ?? ''}» e as fotografias dela saem ${guardada?.publicada ? 'do site' : 'da gestão'}. Não dá para desfazer.`}
        confirmar="Apagar notícia"
        fechar={() => setPergunta(null)}
        aoConfirmar={apagar}
        aEsperar={pergunta === 'apagar' && ocupado}
      />
      <Confirmar
        aberta={pergunta === 'sair'}
        titulo="Sair sem guardar?"
        texto={
          aSubir
            ? 'Ainda há fotografias a subir e o que mudaste nesta notícia não foi guardado.'
            : 'O que mudaste nesta notícia ainda não foi guardado e perde-se.'
        }
        confirmar="Sair sem guardar"
        fechar={() => setPergunta(null)}
        aoConfirmar={sair}
      />
    </Ecra>
  );
}
