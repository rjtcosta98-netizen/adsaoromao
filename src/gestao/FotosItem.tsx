import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Camera, ImagePlus, RotateCcw } from 'lucide-react';
import { urlPublico } from '@/lib/conteudo';
import { apagarFicheiros } from './envio';
import { useFilaDeEnvio, type Envio, type FotoEnviada } from './fila';
import { Botao, FOCO, Folha, Seccao } from './ui';

/** Mosaico de uma fotografia ainda na fila; a que falhou abre as opções */
export function MosaicoEnvio({ envio, abrir }: { envio: Envio; abrir: () => void }) {
  const falhou = envio.fase === 'falhou';
  const texto =
    envio.fase === 'fila'
      ? 'Na fila'
      : envio.fase === 'a-preparar'
        ? 'A preparar'
        : envio.fase === 'a-enviar'
          ? `${Math.round(envio.progresso * 100)}%`
          : 'Falhou';
  const conteudo = (
    <>
      {envio.previa && <img src={envio.previa} alt="" className="absolute inset-0 size-full object-cover opacity-50" />}
      <span className={`absolute inset-0 ${falhou ? 'bg-[#b42318]/70' : 'bg-navy-950/55'}`} />
      <span className="relative flex flex-col items-center gap-1 text-[13px] font-bold text-white">
        {falhou && <AlertTriangle size={20} aria-hidden="true" />}
        <span className="tabular-nums">{texto}</span>
      </span>
      {envio.fase === 'a-enviar' && (
        <span className="absolute inset-x-2 bottom-2 h-1.5 overflow-hidden rounded-full bg-white/30">
          <span className="block h-full rounded-full bg-yellow-400 transition-[width]" style={{ width: `${Math.round(envio.progresso * 100)}%` }} />
        </span>
      )}
    </>
  );
  const base = 'relative grid aspect-square w-full place-items-center overflow-hidden rounded-md bg-navy-900';
  return falhou ? (
    <button type="button" onClick={abrir} aria-label={`Fotografia que não subiu: ${envio.erro ?? ''}`} className={`${base} ${FOCO}`}>
      {conteudo}
    </button>
  ) : (
    <div className={base} role="img" aria-label={`Fotografia a enviar: ${texto}`}>
      {conteudo}
    </div>
  );
}

/** Folha com as opções de uma fotografia que não subiu */
export function FolhaFalhada({ envio, fechar, repetir, desistir }: { envio: Envio | null; fechar: () => void; repetir: () => void; desistir: () => void }) {
  return (
    <Folha titulo="Esta fotografia não subiu" texto={envio?.erro} aberta={!!envio} fechar={fechar}>
      <div className="flex flex-col gap-2.5">
        <Botao
          onClick={() => {
            repetir();
            fechar();
          }}
        >
          <RotateCcw size={18} aria-hidden="true" />
          Repetir
        </Botao>
        <Botao
          variante="perigoSuave"
          onClick={() => {
            desistir();
            fechar();
          }}
        >
          Desistir desta fotografia
        </Botao>
      </div>
    </Folha>
  );
}

/** Uma fotografia de uma notícia ou peça: o caminho no bucket, ou null enquanto sobe */
export interface FotoItem {
  chave: string;
  caminho: string | null;
}

/**
 * Fotografias de uma notícia ou peça. Sobem logo que escolhidas, mas só ficam
 * no site quando se guarda: ao sair sem guardar, as que subiram nesta visita
 * saem do bucket; as que se tiram só saem do bucket depois de guardar.
 * Sair a meio de guardar não apaga nada: a linha pode já apontar para elas.
 */
export function useFotosDoItem(pasta: 'noticias' | 'produtos' | 'parceiros') {
  const [fotos, setFotos] = useState<FotoItem[]>([]);
  const guardadas = useRef<string[]>([]);
  const porGuardar = useRef(new Set<string>());
  const montado = useRef(true);
  const aGravar = useRef(false);

  const concluir = useCallback((foto: FotoEnviada, chave: string) => {
    // Acabou de subir depois de se sair do editor: ninguém a vai guardar
    if (!montado.current) {
      void apagarFicheiros([foto.caminho]);
      return;
    }
    porGuardar.current.add(foto.caminho);
    setFotos((l) => l.map((f) => (f.chave === chave ? { ...f, caminho: foto.caminho } : f)));
  }, []);
  // Logótipos em PNG: um logótipo branco fica transparente sobre a cor de fundo do parceiro
  const fila = useFilaDeEnvio(pasta, false, concluir, pasta === 'parceiros');

  useEffect(() => {
    montado.current = true;
    const pendentes = porGuardar.current;
    return () => {
      montado.current = false;
      if (pendentes.size && !aGravar.current) void apagarFicheiros([...pendentes]);
      pendentes.clear();
    };
  }, []);

  /** As fotografias que já estão guardadas na base de dados */
  const iniciar = useCallback((caminhos: string[]) => {
    guardadas.current = caminhos;
    setFotos(caminhos.map((caminho) => ({ chave: caminho, caminho })));
  }, []);

  const juntar = (ficheiros: File[]) => {
    const chaves = fila.juntar(ficheiros);
    setFotos((l) => [...l, ...chaves.map((chave) => ({ chave, caminho: null }))]);
  };

  const passarAPrimeira = (chave: string) =>
    setFotos((l) => {
      const foto = l.find((f) => f.chave === chave);
      return foto ? [foto, ...l.filter((f) => f.chave !== chave)] : l;
    });

  const tirar = (chave: string) => {
    const foto = fotos.find((f) => f.chave === chave);
    if (!foto) return;
    setFotos((l) => l.filter((f) => f.chave !== chave));
    if (!foto.caminho) fila.tirar(chave);
    else if (porGuardar.current.delete(foto.caminho)) void apagarFicheiros([foto.caminho]);
  };

  /** Grava o item; depois, o que ficou passa a guardado e o que saiu deixa o bucket */
  const guardar = async <T extends { fotos: string[] }>(gravar: () => Promise<T>): Promise<T> => {
    aGravar.current = true;
    try {
      const item = await gravar();
      const sairam = guardadas.current.filter((c) => !item.fotos.includes(c));
      guardadas.current = item.fotos;
      porGuardar.current.clear();
      await apagarFicheiros(sairam);
      return item;
    } finally {
      aGravar.current = false;
    }
  };

  /** Falso depois de se sair do editor, mesmo com uma gravação ainda a acabar */
  const naPagina = () => montado.current;

  const caminhos = fotos.flatMap((f) => (f.caminho ? [f.caminho] : []));
  const mudaram = caminhos.join('\n') !== guardadas.current.join('\n') || fotos.length !== caminhos.length;

  return { fotos, fila, iniciar, juntar, passarAPrimeira, tirar, guardar, naPagina, caminhos, mudaram };
}

export type EstadoFotos = ReturnType<typeof useFotosDoItem>;

interface FotosDoItemProps {
  estado: EstadoFotos;
  /** "Capa" nas notícias, "Principal" na loja */
  primeira: string;
  ajuda: string;
  erro?: string | null;
}

export function FotosDoItem({ estado, primeira, ajuda, erro }: FotosDoItemProps) {
  const { fotos, fila } = estado;
  const camara = useRef<HTMLInputElement>(null);
  const galeria = useRef<HTMLInputElement>(null);
  const [aberta, setAberta] = useState<string | null>(null);
  const [falhada, setFalhada] = useState<Envio | null>(null);

  const escolher = (e: React.ChangeEvent<HTMLInputElement>) => {
    const ficheiros = [...(e.target.files ?? [])];
    e.target.value = '';
    if (ficheiros.length) estado.juntar(ficheiros);
  };

  const posicao = fotos.findIndex((f) => f.chave === aberta);
  const fotoAberta = posicao >= 0 ? fotos[posicao] : null;

  return (
    <Seccao titulo={`Fotografias · ${fotos.length}`}>
      <input ref={camara} type="file" accept="image/*" capture="environment" className="hidden" onChange={escolher} />
      <input ref={galeria} type="file" accept="image/*" multiple className="hidden" onChange={escolher} />

      <p className={`text-[13.5px] leading-snug ${erro ? 'font-semibold text-[#b42318]' : 'text-mut'}`}>{erro || ajuda}</p>

      {fotos.length > 0 && (
        <ul className="grid grid-cols-3 gap-1.5">
          {fotos.map((foto, n) => {
            const envio = fila.itens.find((i) => i.chave === foto.chave);
            return (
              <li key={foto.chave}>
                {foto.caminho ? (
                  <button
                    type="button"
                    onClick={() => setAberta(foto.chave)}
                    aria-label={`Fotografia ${n + 1}${n === 0 ? `, ${primeira.toLowerCase()}` : ''}`}
                    className={`relative block aspect-square w-full overflow-hidden rounded-md bg-bone-200 ${FOCO}`}
                  >
                    <img src={urlPublico(foto.caminho)} alt="" loading="lazy" className="size-full object-cover" />
                    {n === 0 && (
                      <span className="absolute left-1.5 top-1.5 rounded bg-yellow-400 px-1.5 py-1 text-[10.5px] font-bold uppercase leading-none tracking-[0.06em] text-navy-950">
                        {primeira}
                      </span>
                    )}
                  </button>
                ) : envio ? (
                  <MosaicoEnvio envio={envio} abrir={() => setFalhada(envio)} />
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex gap-2.5">
        <Botao variante="secundario" pequeno className="flex-1" onClick={() => camara.current?.click()}>
          <Camera size={18} aria-hidden="true" />
          Câmara
        </Botao>
        <Botao variante="secundario" pequeno className="flex-1" onClick={() => galeria.current?.click()}>
          <ImagePlus size={18} aria-hidden="true" />
          Escolher
        </Botao>
      </div>

      <Folha
        titulo={fotoAberta ? `Fotografia ${posicao + 1} de ${fotos.length}` : ''}
        texto="Tirar a fotografia só a apaga do site quando guardares."
        aberta={!!fotoAberta}
        fechar={() => setAberta(null)}
      >
        {fotoAberta?.caminho && (
          <>
            <img src={urlPublico(fotoAberta.caminho)} alt="" className="max-h-[38dvh] w-full rounded-lg bg-bone-200 object-contain" />
            <div className="flex flex-col gap-2.5">
              {posicao > 0 && (
                <Botao
                  onClick={() => {
                    estado.passarAPrimeira(fotoAberta.chave);
                    setAberta(null);
                  }}
                >
                  Passar a {primeira.toLowerCase()}
                </Botao>
              )}
              <Botao
                variante="perigoSuave"
                onClick={() => {
                  estado.tirar(fotoAberta.chave);
                  setAberta(null);
                }}
              >
                Tirar esta fotografia
              </Botao>
              <Botao variante="secundario" onClick={() => setAberta(null)}>
                Fechar
              </Botao>
            </div>
          </>
        )}
      </Folha>

      <FolhaFalhada
        envio={falhada}
        fechar={() => setFalhada(null)}
        repetir={() => falhada && fila.repetir(falhada.chave)}
        desistir={() => falhada && estado.tirar(falhada.chave)}
      />
    </Seccao>
  );
}
