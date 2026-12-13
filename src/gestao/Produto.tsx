import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ExternalLink, Plus } from 'lucide-react';
import { apagarProduto, guardarProduto, lerProduto, type CategoriaProduto, type Produto } from './dados';
import { FotosDoItem, useFotosDoItem } from './FotosItem';
import { BASE, Botao, CaixaErro, Campo, Confirmar, Ecra, Estado, FOCO, Interruptor, Opcao, Opcoes, Seccao, Topo, useAvisar } from './ui';

const CATEGORIAS: { valor: CategoriaProduto; rotulo: string }[] = [
  { valor: 'OFICIAL', rotulo: 'Oficial' },
  { valor: 'TREINO', rotulo: 'Treino' },
  { valor: 'CASUAL', rotulo: 'Casual' },
  { valor: 'ACESSÓRIOS', rotulo: 'Acessórios' },
];

// Pela ordem do mais pequeno ao maior: a loja resume-os como «S a XL»
const TAMANHOS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const UNICO = 'ÚNICO';

const PRECO = /^\d{1,6}([.,]\d{1,2})?$/;

/** O preço fica em texto enquanto se escreve, com vírgula ou ponto */
interface Campos {
  nome: string;
  preco: string;
  categoria: CategoriaProduto;
  tamanhos: string[];
  visivel: boolean;
  esgotado: boolean;
  novo: boolean;
}

type Erros = Partial<Record<'nome' | 'preco' | 'fotos', string>>;

const camposDe = (p: Produto): Campos => ({
  nome: p.nome,
  preco: p.preco === null ? '' : String(p.preco).replace('.', ','),
  categoria: p.categoria,
  tamanhos: p.tamanhos,
  visivel: p.visivel,
  esgotado: p.esgotado,
  novo: p.novo,
});

const iguais = (a: Campos, b: Campos) =>
  a.nome === b.nome &&
  a.preco === b.preco &&
  a.categoria === b.categoria &&
  a.tamanhos.join('\n') === b.tamanhos.join('\n') &&
  a.visivel === b.visivel &&
  a.esgotado === b.esgotado &&
  a.novo === b.novo;

/** Os tamanhos da lista pela ordem dela, os outros a seguir pela ordem em que entraram */
const ordenar = (tamanhos: string[]) => [
  ...TAMANHOS.filter((t) => tamanhos.includes(t)),
  ...tamanhos.filter((t) => !TAMANHOS.includes(t)),
];

export function ProdutoEditor() {
  const { id: param } = useParams();
  const nova = param === undefined;
  const id = Number(param);
  const navegar = useNavigate();
  const avisar = useAvisar();
  const fotos = useFotosDoItem('produtos');
  const { iniciar } = fotos;

  const [guardado, setGuardado] = useState<Produto | null>(null);
  const [base, setBase] = useState<Campos | null>(
    nova ? { nome: '', preco: '', categoria: 'OFICIAL', tamanhos: [], visivel: false, esgotado: false, novo: false } : null,
  );
  const [campos, setCampos] = useState<Campos | null>(base);
  const [outroTamanho, setOutroTamanho] = useState('');
  const [erroLeitura, setErroLeitura] = useState<string | null>(null);
  const [erros, setErros] = useState<Erros>({});
  const [ocupado, setOcupado] = useState<string | false>(false);
  const [pergunta, setPergunta] = useState<'apagar' | 'sair' | null>(null);

  const carregar = useCallback(() => {
    if (nova) return;
    if (!Number.isInteger(id)) {
      setErroLeitura('Esta peça não existe. Volta à loja.');
      return;
    }
    setErroLeitura(null);
    lerProduto(id).then(
      (p) => {
        setGuardado(p);
        setBase(camposDe(p));
        setCampos(camposDe(p));
        iniciar(p.fotos);
      },
      (e: Error) => setErroLeitura(e.message),
    );
  }, [nova, id, iniciar]);
  useEffect(carregar, [carregar]);

  const sair = () => navegar(`${BASE}/loja`);
  const mudou = !!campos && !!base && (!iguais(campos, base) || fotos.mudaram);
  const pedirSaida = () => (mudou || fotos.fila.aTrabalhar ? setPergunta('sair') : sair());

  if (erroLeitura || !campos || !base) {
    return (
      <Ecra topo={<Topo titulo="Peça" voltar={{ rotulo: 'Voltar à loja', onClick: sair }} />}>
        {erroLeitura ? (
          <CaixaErro texto={erroLeitura} tentar={Number.isInteger(id) ? carregar : undefined} />
        ) : (
          <div role="status" aria-label="A carregar a peça" className="flex flex-col gap-4">
            <div className="h-12 rounded-lg bg-bone-200 motion-safe:animate-pulse" />
            <div className="aspect-[3/1] rounded-lg bg-bone-200 motion-safe:animate-pulse" />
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

  const alternarTamanho = (t: string) => {
    const tem = campos.tamanhos.includes(t);
    // «Único» não se junta a outros tamanhos
    if (t === UNICO) mudar({ tamanhos: tem ? [] : [UNICO] });
    else mudar({ tamanhos: ordenar(tem ? campos.tamanhos.filter((x) => x !== t) : [...campos.tamanhos.filter((x) => x !== UNICO), t]) });
  };

  const juntarTamanho = () => {
    const t = outroTamanho.trim().toLocaleUpperCase('pt-PT');
    setOutroTamanho('');
    if (!t || campos.tamanhos.includes(t)) return;
    if (t === UNICO || TAMANHOS.includes(t)) {
      alternarTamanho(t);
      return;
    }
    mudar({ tamanhos: ordenar([...campos.tamanhos.filter((x) => x !== UNICO), t]) });
  };

  const guardar = async () => {
    const nome = campos.nome.trim();
    const preco = campos.preco.trim();
    const encontrados: Erros = {};
    if (!nome) encontrados.nome = 'Escreve o nome da peça.';
    if (preco && !PRECO.test(preco)) encontrados.preco = 'Escreve só o número, como 25 ou 12,50.';
    if (fotos.fila.falhadas) encontrados.fotos = 'Há fotografias que não subiram: toca nelas para repetir ou desistir.';
    else if (campos.visivel && !fotos.caminhos.length) encontrados.fotos = 'Para aparecer na loja, junta pelo menos uma fotografia.';
    setErros(encontrados);
    if (Object.keys(encontrados).length) {
      avisar('Falta corrigir o que está assinalado a vermelho.', true);
      return;
    }

    setOcupado('A guardar…');
    try {
      const p = await fotos.guardar(() =>
        guardarProduto(guardado?.id ?? null, {
          nome,
          preco: preco ? Number(preco.replace(',', '.')) : null,
          categoria: campos.categoria,
          tamanhos: campos.tamanhos,
          fotos: fotos.caminhos,
          visivel: campos.visivel,
          esgotado: campos.esgotado,
          novo: campos.novo,
        }),
      );
      avisar(
        p.visivel && !guardado?.visivel
          ? 'Peça guardada. Já aparece na loja do site.'
          : !p.visivel && guardado?.visivel
            ? 'Peça escondida. Saiu da loja do site.'
            : 'Peça guardada.',
      );
      // Saiu do editor enquanto gravava: o aviso chega, mas não se volta para trás
      if (!fotos.naPagina()) return;
      setGuardado(p);
      setBase(camposDe(p));
      setCampos(camposDe(p));
      if (nova) navegar(`${BASE}/loja/${p.id}`, { replace: true });
    } catch (e) {
      avisar((e as Error).message, true);
    } finally {
      setOcupado(false);
    }
  };

  const apagar = async () => {
    if (!guardado) return;
    setOcupado('A apagar…');
    try {
      await apagarProduto(guardado);
      avisar('Peça apagada.');
      navegar(`${BASE}/loja`, { replace: true });
    } catch (e) {
      avisar((e as Error).message, true);
      setOcupado(false);
    }
  };

  const aSubir = fotos.fila.aTrabalhar;
  const extras = campos.tamanhos.filter((t) => t !== UNICO && !TAMANHOS.includes(t));

  return (
    <Ecra
      topo={<Topo titulo={nova ? 'Nova peça' : 'Peça'} voltar={{ rotulo: 'Voltar à loja', onClick: pedirSaida }} />}
      barra={
        <Botao
          className="w-full"
          onClick={guardar}
          disabled={(!mudou && !nova) || aSubir}
          aEsperar={(ocupado === 'A guardar…' && ocupado) || (aSubir && 'A enviar fotografias…')}
        >
          {!mudou && !nova ? 'Tudo guardado' : 'Guardar'}
        </Botao>
      }
    >
      {guardado && (
        <div className="flex items-center gap-2.5 rounded-lg bg-white p-3 pl-4 shadow-[inset_0_0_0_1px_#dfe5ef]">
          <Estado ligado={guardado.visivel} sim="Visível" nao="Oculta" />
          <span className="min-w-0 flex-1 text-[14.5px] leading-snug text-mut">
            {guardado.visivel ? 'Está na loja do site.' : 'Ainda não aparece na loja.'}
          </span>
          {guardado.visivel && (
            <a
              href="/loja"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[14px] font-semibold text-navy-900 hover:bg-navy-900/5 ${FOCO}`}
            >
              <ExternalLink size={17} aria-hidden="true" />
              Ver a loja
            </a>
          )}
        </div>
      )}

      <div className="flex flex-col gap-5">
        <Campo
          rotulo="Nome"
          value={campos.nome}
          onChange={(e) => mudar({ nome: e.target.value })}
          erro={erros.nome}
          ajuda="A loja arruma as peças pelo nome: começa pelo tipo, como SWEATSHIRT ADSR 25/26."
          autoCapitalize="characters"
          maxLength={120}
        />
        <Campo
          rotulo="Preço em euros"
          value={campos.preco}
          onChange={(e) => mudar({ preco: e.target.value })}
          erro={erros.preco}
          ajuda="Como 25 ou 12,50. Em branco, a loja mostra «Sob consulta»."
          inputMode="decimal"
          autoComplete="off"
          maxLength={9}
        />
        <Opcoes rotulo="Categoria">
          {CATEGORIAS.map((c) => (
            <Opcao key={c.valor} ligada={campos.categoria === c.valor} onClick={() => mudar({ categoria: c.valor })}>
              {c.rotulo}
            </Opcao>
          ))}
        </Opcoes>
      </div>

      <Seccao titulo="Tamanhos">
        <Opcoes rotulo="Tamanhos à venda" ajuda="Toca para ligar ou desligar. Sem nenhum, a ficha não pede tamanho.">
          {[...TAMANHOS, ...extras, UNICO].map((t) => (
            <Opcao key={t} ligada={campos.tamanhos.includes(t)} onClick={() => alternarTamanho(t)}>
              {t === UNICO ? 'Único' : t}
            </Opcao>
          ))}
        </Opcoes>
        <div className="flex items-end gap-2.5">
          <div className="min-w-0 flex-1">
            <Campo
              rotulo="Outro tamanho"
              value={outroTamanho}
              onChange={(e) => setOutroTamanho(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  juntarTamanho();
                }
              }}
              enterKeyHint="done"
              autoCapitalize="characters"
              autoComplete="off"
              maxLength={12}
            />
          </div>
          {/* Da altura da caixa, ao lado dela */}
          <div className="flex h-12 shrink-0 items-center">
            <Botao variante="secundario" pequeno onClick={juntarTamanho} disabled={!outroTamanho.trim()}>
              <Plus size={18} aria-hidden="true" />
              Juntar
            </Botao>
          </div>
        </div>
      </Seccao>

      <FotosDoItem
        estado={fotos}
        primeira="Principal"
        ajuda="A principal aparece no catálogo. Na ficha da peça aparecem todas."
        erro={erros.fotos}
      />

      <Seccao titulo="Na loja">
        <div className="flex flex-col gap-2.5">
          <Interruptor
            rotulo="Visível na loja"
            descricao={campos.visivel ? 'Aparece na loja do site depois de guardares.' : 'Oculta: só se vê aqui na gestão.'}
            ligado={campos.visivel}
            onChange={(visivel) => mudar({ visivel })}
          />
          <Interruptor
            rotulo="Esgotada"
            descricao={
              campos.esgotado
                ? 'Fica na loja com a etiqueta Esgotado; em vez de encomendar, pergunta-se quando volta.'
                : 'Pode encomendar-se pelo WhatsApp ou por email.'
            }
            ligado={campos.esgotado}
            onChange={(esgotado) => mudar({ esgotado })}
          />
          <Interruptor
            rotulo="Novidade"
            descricao={campos.novo ? 'Aparece na loja com a etiqueta Novo.' : 'Sem a etiqueta Novo.'}
            ligado={campos.novo}
            onChange={(novo) => mudar({ novo })}
          />
        </div>
      </Seccao>

      {guardado && (
        <Botao variante="perigoSuave" onClick={() => setPergunta('apagar')} disabled={aSubir || !!ocupado}>
          Apagar peça
        </Botao>
      )}

      <Confirmar
        aberta={pergunta === 'apagar'}
        titulo="Apagar a peça?"
        texto={`«${guardado?.nome ?? ''}» e as fotografias dela saem ${guardado?.visivel ? 'da loja do site' : 'da gestão'}. Não dá para desfazer.`}
        confirmar="Apagar peça"
        fechar={() => setPergunta(null)}
        aoConfirmar={apagar}
        aEsperar={pergunta === 'apagar' && ocupado}
      />
      <Confirmar
        aberta={pergunta === 'sair'}
        titulo="Sair sem guardar?"
        texto={
          aSubir
            ? 'Ainda há fotografias a subir e o que mudaste nesta peça não foi guardado.'
            : 'O que mudaste nesta peça ainda não foi guardado e perde-se.'
        }
        confirmar="Sair sem guardar"
        fechar={() => setPergunta(null)}
        aoConfirmar={sair}
      />
    </Ecra>
  );
}
