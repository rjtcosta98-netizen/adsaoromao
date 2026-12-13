import React, { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ImagePlus, Plus } from 'lucide-react';
import { urlPublico } from '@/lib/conteudo';
import { prepararFoto } from '../fotos';
import { enviarFicheiro, novoId } from '../envio';
import { AreaTexto, Botao, Campo, Confirmar, FOCO, Interruptor, Opcao, Opcoes, Seccao, useAvisar } from '../ui';
import { acrescentar, definirEm, mover, opcoesDe, remover, type Caminho, type Esquema } from './logica';

/*
 * Editor conduzido pelo esquema (logica.ts). Cada mudança vai ao documento pelo
 * caminho do campo, sobre o estado mais recente: uma fotografia que acaba de subir
 * depois de outras mudanças não as desfaz. Os itens fechados ficam montados
 * (escondidos) para um envio a meio não se perder ao fechar o item.
 */

interface Contexto {
  doc: unknown;
  mudarEm: (caminho: Caminho, valor: unknown) => void;
  pasta: string;
  contarEnvio: (delta: 1 | -1) => void;
}

const ContextoEditor = createContext<Contexto | null>(null);
const useEditor = () => useContext(ContextoEditor)!;

interface EditorProps {
  esquema: Esquema;
  doc: unknown;
  setDoc: React.Dispatch<React.SetStateAction<unknown>>;
  /** Pasta das fotografias enviadas, dentro de conteudos/ no bucket */
  pasta: string;
  /** +1 quando uma fotografia começa a subir, -1 quando acaba (bem ou mal) */
  contarEnvio: (delta: 1 | -1) => void;
}

export function Editor({ esquema, doc, setDoc, pasta, contarEnvio }: EditorProps) {
  const mudarEm = useCallback((caminho: Caminho, valor: unknown) => setDoc((d: unknown) => definirEm(d, caminho, valor)), [setDoc]);
  const campos = esquema.tipo === 'objeto' ? Object.entries(esquema.campos) : null;
  return (
    <ContextoEditor.Provider value={{ doc, mudarEm, pasta, contarEnvio }}>
      {campos ? (
        campos.map(([chave, campo]) => {
          const valor = (doc as Record<string, unknown> | null)?.[chave];
          if (campo.tipo !== 'lista' && campo.tipo !== 'objeto') return <CampoEditor key={chave} esquema={campo} valor={valor} caminho={[chave]} />;
          return (
            <Seccao key={chave} titulo={campo.rotulo}>
              {campo.ajuda && <p className="-mt-1.5 text-[13.5px] leading-snug text-mut">{campo.ajuda}</p>}
              <CampoEditor esquema={campo} valor={valor} caminho={[chave]} solto />
            </Seccao>
          );
        })
      ) : (
        <CampoEditor esquema={esquema} valor={doc} caminho={[]} solto />
      )}
    </ContextoEditor.Provider>
  );
}

interface CampoProps {
  esquema: Esquema;
  valor: unknown;
  caminho: Caminho;
  /** Sem rótulo próprio: a secção ou o item à volta já o mostra */
  solto?: boolean;
}

function CampoEditor({ esquema: e, valor, caminho, solto }: CampoProps) {
  const { mudarEm } = useEditor();
  const mudar = (v: unknown) => mudarEm(caminho, v);
  const rotulo = e.opcional && e.tipo !== 'sim' ? `${e.rotulo} (opcional)` : e.rotulo;
  const texto = typeof valor === 'string' || typeof valor === 'number' ? String(valor) : '';

  switch (e.tipo) {
    case 'texto':
      return <Campo rotulo={rotulo} ajuda={e.ajuda} value={texto} onChange={(ev) => mudar(ev.target.value)} />;
    case 'url':
      return (
        <Campo
          rotulo={rotulo}
          ajuda={e.ajuda}
          value={texto}
          onChange={(ev) => mudar(ev.target.value.trim())}
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
      );
    case 'numero':
      return (
        <Campo
          rotulo={rotulo}
          ajuda={e.ajuda}
          value={texto}
          inputMode="numeric"
          autoComplete="off"
          onChange={(ev) => {
            const t = ev.target.value.trim();
            // Só algarismos: o que não for número fica por escrever
            if (!t) mudar(undefined);
            else if (/^\d{1,9}$/.test(t)) mudar(Number(t));
          }}
        />
      );
    case 'longo':
      return <AreaTexto rotulo={rotulo} ajuda={e.ajuda} value={texto} onChange={(ev) => mudar(ev.target.value)} />;
    case 'textos-por-linha':
      return (
        <AreaTexto
          rotulo={rotulo}
          ajuda={e.ajuda ?? 'Uma por linha.'}
          value={Array.isArray(valor) ? valor.join('\n') : ''}
          // As linhas em branco só saem ao guardar: assim dá para carregar em Enter e escrever a seguinte
          onChange={(ev) => mudar(ev.target.value.split('\n'))}
        />
      );
    case 'sim':
      return <Interruptor rotulo={rotulo} descricao={e.ajuda ?? ''} ligado={valor === true} onChange={mudar} />;
    case 'opcao':
      return <OpcaoEditor esquema={e} rotulo={rotulo} valor={texto} mudar={mudar} />;
    case 'imagem':
      return <ImagemEditor esquema={e} rotulo={rotulo} valor={texto} caminho={caminho} />;
    case 'lista':
      return <ListaEditor esquema={e} rotulo={rotulo} valor={valor} caminho={caminho} solto={solto} />;
    case 'objeto':
      return <ObjetoEditor esquema={e} rotulo={rotulo} valor={valor} caminho={caminho} solto={solto} />;
  }
}

function Rotulo({ id, texto, ajuda }: { id?: string; texto: string; ajuda?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <p id={id} className="text-[14px] font-semibold text-navy-900">
        {texto}
      </p>
      {ajuda && <p className="text-[13.5px] leading-snug text-mut">{ajuda}</p>}
    </div>
  );
}

// ── Escolha ──────────────────────────────────────────────────

type De<T extends Esquema['tipo']> = Extract<Esquema, { tipo: T }>;

function OpcaoEditor({ esquema: e, rotulo, valor, mudar }: { esquema: De<'opcao'>; rotulo: string; valor: string; mudar: (v: unknown) => void }) {
  const { doc } = useEditor();
  const id = useId();
  const opcoes = opcoesDe(e, doc);

  // Poucas opções cabem em pílulas; muitas (os clubes da Cup) vão para uma lista de escolha
  if (opcoes.length <= 6) {
    return (
      <Opcoes rotulo={rotulo} ajuda={e.ajuda}>
        {e.opcional && (
          <Opcao ligada={!valor} onClick={() => mudar(undefined)}>
            Nenhum
          </Opcao>
        )}
        {opcoes.map((o) => (
          <Opcao key={o.valor} ligada={valor === o.valor} onClick={() => mudar(o.valor)}>
            {o.rotulo}
          </Opcao>
        ))}
      </Opcoes>
    );
  }
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[14px] font-semibold text-navy-900">
        {rotulo}
      </label>
      <select
        id={id}
        value={valor}
        onChange={(ev) => mudar(ev.target.value || undefined)}
        className="h-12 w-full rounded-lg border border-[#cfd8e6] bg-white px-3 text-[16px] text-ink focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/15"
      >
        <option value="" disabled={!e.opcional}>
          {e.opcional ? 'Nenhum' : 'Escolhe…'}
        </option>
        {valor && !opcoes.some((o) => o.valor === valor) && <option value={valor}>Já não existe: escolhe outro</option>}
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
      </select>
      {e.ajuda && <p className="text-[13.5px] leading-snug text-mut">{e.ajuda}</p>}
    </div>
  );
}

// ── Imagem ───────────────────────────────────────────────────

function ImagemEditor({ esquema: e, rotulo, valor, caminho }: { esquema: De<'imagem'>; rotulo: string; valor: string; caminho: Caminho }) {
  const { mudarEm, pasta, contarEnvio } = useEditor();
  const avisar = useAvisar();
  const escolher = useRef<HTMLInputElement>(null);
  const [progresso, setProgresso] = useState<number | null>(null);
  const [falhou, setFalhou] = useState<string | null>(null);
  // O item pode mudar de lugar enquanto a fotografia sobe: grava-se onde ele estiver no fim
  const onde = useRef(caminho);
  onde.current = caminho;
  const vivo = useRef(true);
  useEffect(() => {
    vivo.current = true;
    return () => {
      vivo.current = false;
    };
  }, []);

  const mudar = (url: string, medidas: { largura: number; altura: number } | null) => {
    mudarEm(onde.current, url);
    const pai = onde.current.slice(0, -1);
    for (const [chave, v] of Object.entries(e.junto?.(url, medidas) ?? {})) mudarEm([...pai, chave], v);
  };

  const enviar = async (ficheiro: File) => {
    setProgresso(0);
    contarEnvio(1);
    try {
      const { grande } = await prepararFoto(ficheiro, false, e.transparente);
      const caminhoFicheiro = `conteudos/${pasta}/${novoId()}.${grande.blob.type === 'image/png' ? 'png' : 'jpg'}`;
      await enviarFicheiro(caminhoFicheiro, grande.blob, (p) => vivo.current && setProgresso(p));
      // shortcut: a fotografia que se troca ou que sobe e não se guarda fica no bucket sem uso; limpar se o espaço apertar
      if (vivo.current) mudar(urlPublico(caminhoFicheiro), grande);
    } catch (erro) {
      avisar((erro as Error).message, true);
    } finally {
      contarEnvio(-1);
      if (vivo.current) setProgresso(null);
    }
  };

  const src = valor && (e.previa ? e.previa(valor) : valor);
  return (
    <div className="flex flex-col gap-2.5">
      <Campo
        rotulo={rotulo}
        ajuda={e.ajuda ?? 'Envia uma fotografia ou cola aqui o endereço de uma imagem.'}
        value={valor}
        onChange={(ev) => mudar(ev.target.value.trim(), null)}
        inputMode="url"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      {src &&
        (falhou === src ? (
          <p className="text-[13.5px] font-semibold leading-snug text-[#b42318]">Esta imagem não abre. Confirma o endereço ou envia outra.</p>
        ) : (
          <img src={src} alt="" onError={() => setFalhou(src)} className="max-h-44 w-fit max-w-full rounded-md bg-bone-200 object-contain" />
        ))}
      <input
        ref={escolher}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(ev) => {
          const ficheiro = ev.target.files?.[0];
          ev.target.value = '';
          if (ficheiro) void enviar(ficheiro);
        }}
      />
      <Botao
        variante="secundario"
        pequeno
        className="self-start"
        onClick={() => escolher.current?.click()}
        aEsperar={progresso !== null && `A enviar… ${Math.round(progresso * 100)}%`}
      >
        <ImagePlus size={18} aria-hidden="true" />
        Enviar fotografia
      </Botao>
    </div>
  );
}

// ── Lista ────────────────────────────────────────────────────

let ultimaChave = 0;
const novaChave = () => ++ultimaChave;

function BotaoIcone({ rotulo, ...resto }: { rotulo: string } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'type'>) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      className={`grid size-11 shrink-0 place-items-center rounded-md text-navy-900 hover:bg-navy-900/5 disabled:text-[#c4cddc] disabled:hover:bg-transparent ${FOCO}`}
      {...resto}
    />
  );
}

function ListaEditor({ esquema: e, rotulo, valor, caminho, solto }: { esquema: De<'lista'>; rotulo: string; valor: unknown; caminho: Caminho; solto?: boolean }) {
  const { doc, mudarEm } = useEditor();
  const lista: unknown[] = Array.isArray(valor) ? valor : [];
  // Chaves estáveis: ao subir ou descer, cada item leva consigo o que tem aberto e o que está a enviar
  const chaves = useRef<number[]>([]);
  if (chaves.current.length !== lista.length) chaves.current = lista.map(() => novaChave());
  const [aberto, setAberto] = useState<number | null>(null);
  const [aRemover, setARemover] = useState<number | null>(null);
  // Subir, descer ou remover desliga ou tira o botão carregado: o foco passa ao cabeçalho do item, sem cair no body
  const listaEl = useRef<HTMLUListElement>(null);
  const focar = useRef<number | null>(null);
  useEffect(() => {
    if (focar.current === null) return;
    listaEl.current?.querySelectorAll<HTMLButtonElement>(':scope > li > div > [data-cabeca]')[focar.current]?.focus();
    focar.current = null;
  });

  const resumo = (i: number) => e.resumo(lista[i], i, doc) || `N.º ${i + 1}`;

  const deslocar = (i: number, delta: -1 | 1) => {
    chaves.current = mover(chaves.current, i, delta);
    mudarEm(caminho, mover(lista, i, delta));
    setAberto((a) => (a === i ? i + delta : a === i + delta ? i : a));
    focar.current = i + delta;
  };

  const juntar = () => {
    chaves.current = [...chaves.current, novaChave()];
    mudarEm(caminho, acrescentar(lista, e.modelo, doc));
    setAberto(lista.length);
  };

  const tirar = () => {
    if (aRemover === null) return;
    chaves.current = remover(chaves.current, aRemover);
    mudarEm(caminho, remover(lista, aRemover));
    setAberto(null);
    focar.current = Math.min(aRemover, lista.length - 2);
    setARemover(null);
  };

  return (
    <div className="flex flex-col gap-2.5">
      {!solto && <Rotulo texto={rotulo} ajuda={e.ajuda} />}
      {lista.length > 0 && (
        <ul ref={listaEl} className="flex flex-col gap-2">
          {lista.map((item, i) => {
            const aberta = aberto === i;
            const nome = resumo(i);
            return (
              <li key={chaves.current[i]} className="rounded-lg bg-white shadow-[inset_0_0_0_1px_#dfe5ef]">
                <div className="flex items-center gap-0.5 p-1">
                  <button
                    type="button"
                    data-cabeca
                    aria-expanded={aberta}
                    onClick={() => setAberto(aberta ? null : i)}
                    className={`flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-md px-2.5 text-left text-[15px] font-semibold text-ink ${FOCO}`}
                  >
                    <ChevronDown size={18} aria-hidden="true" className={`shrink-0 text-[#7d89a0] transition-transform ${aberta ? 'rotate-180' : ''}`} />
                    <span className="truncate">{nome}</span>
                  </button>
                  <BotaoIcone rotulo={`Subir «${nome}»`} disabled={i === 0} onClick={() => deslocar(i, -1)}>
                    <ArrowUp size={18} aria-hidden="true" />
                  </BotaoIcone>
                  <BotaoIcone rotulo={`Descer «${nome}»`} disabled={i === lista.length - 1} onClick={() => deslocar(i, 1)}>
                    <ArrowDown size={18} aria-hidden="true" />
                  </BotaoIcone>
                </div>
                {/* Escondido e não desmontado: ver o comentário no topo */}
                <div className={aberta ? 'flex flex-col gap-4 border-t border-[#dfe5ef] p-3.5' : 'hidden'}>
                  <CampoEditor esquema={e.item} valor={item} caminho={[...caminho, i]} solto />
                  <Botao variante="perigoSuave" pequeno className="self-start" onClick={() => setARemover(i)}>
                    Remover
                  </Botao>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Botao variante="secundario" pequeno className="self-start" onClick={juntar}>
        <Plus size={18} aria-hidden="true" />
        Acrescentar {e.novo}
      </Botao>
      <Confirmar
        aberta={aRemover !== null}
        titulo={`Remover ${e.novo}?`}
        texto={`«${aRemover === null ? '' : resumo(aRemover)}» sai da lista. Só sai do site quando guardares.`}
        confirmar="Remover"
        fechar={() => setARemover(null)}
        aoConfirmar={tirar}
      />
    </div>
  );
}

// ── Objeto ───────────────────────────────────────────────────

function ObjetoEditor({ esquema: e, rotulo, valor, caminho, solto }: { esquema: De<'objeto'>; rotulo: string; valor: unknown; caminho: Caminho; solto?: boolean }) {
  const { mudarEm } = useEditor();
  const id = useId();
  const [aTirar, setATirar] = useState(false);
  const obj = typeof valor === 'object' && valor !== null && !Array.isArray(valor) ? (valor as Record<string, unknown>) : null;
  const nome = e.rotulo.toLowerCase();

  // Opcional e ainda sem nada (o jogo de uma época, a fotografia de grupo)
  if (!obj) {
    return (
      <div className="flex flex-col gap-2">
        {!solto && <Rotulo texto={rotulo} ajuda={e.ajuda} />}
        <Botao variante="secundario" pequeno className="self-start" onClick={() => mudarEm(caminho, structuredClone(e.modelo ?? {}))}>
          <Plus size={18} aria-hidden="true" />
          Juntar {nome}
        </Botao>
      </div>
    );
  }

  const conteudo = (
    <>
      {Object.entries(e.campos).map(([chave, campo]) => (
        <CampoEditor key={chave} esquema={campo} valor={obj[chave]} caminho={[...caminho, chave]} />
      ))}
      {e.opcional && (
        <>
          <Botao variante="perigoSuave" pequeno className="self-start" onClick={() => setATirar(true)}>
            Tirar {nome}
          </Botao>
          <Confirmar
            aberta={aTirar}
            titulo={`Tirar ${nome}?`}
            texto="Sai do site quando guardares."
            confirmar={`Tirar ${nome}`}
            fechar={() => setATirar(false)}
            aoConfirmar={() => {
              setATirar(false);
              mudarEm(caminho, e.opcional === 'nulo' ? null : undefined);
            }}
          />
        </>
      )}
    </>
  );
  if (solto) return conteudo;
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-4 rounded-lg p-3.5 shadow-[inset_0_0_0_1px_#dfe5ef]">
      <Rotulo id={id} texto={rotulo} ajuda={e.ajuda} />
      {conteudo}
    </div>
  );
}
