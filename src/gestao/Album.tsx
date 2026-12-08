import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera, Check, ExternalLink, ImagePlus, RotateCcw } from 'lucide-react';
import { urlPublico } from '@/lib/conteudo';
import { apagarAlbum, apagarFotos, capaDoAlbum, juntarFoto, lerAlbum, mudarAlbum, type Album, type CamposAlbum, type FotoAlbum } from './dados';
import { useFilaDeEnvio, type Envio, type FotoEnviada } from './fila';
import { FolhaFalhada, MosaicoEnvio } from './FotosItem';
import { FormAlbum, fotografias, validarAlbum, type ErrosAlbum } from './Galeria';
import { BASE, Botao, CaixaErro, Confirmar, Ecra, Estado, FOCO, Folha, Seccao, Topo, useAvisar } from './ui';

const iguais = (a: CamposAlbum, b: CamposAlbum) =>
  a.titulo === b.titulo && a.subtitulo === b.subtitulo && a.data === b.data && (a.escalao ?? null) === (b.escalao ?? null);

type Pergunta = 'album' | 'foto' | 'fotos' | 'sair' | null;

export function AlbumEditor() {
  const { id: param } = useParams();
  const id = Number(param);
  const navegar = useNavigate();
  const avisar = useAvisar();

  const [album, setAlbum] = useState<Album | null>(null);
  const [erroLeitura, setErroLeitura] = useState<string | null>(null);
  const [campos, setCampos] = useState<CamposAlbum | null>(null);
  const [errosCampos, setErrosCampos] = useState<ErrosAlbum>({});
  const [ocupado, setOcupado] = useState<string | false>(false);
  const [aberta, setAberta] = useState<FotoAlbum | null>(null);
  const [falhadaAberta, setFalhadaAberta] = useState<Envio | null>(null);
  const [aEscolher, setAEscolher] = useState(false);
  const [escolhidas, setEscolhidas] = useState<Set<number>>(new Set());
  const [pergunta, setPergunta] = useState<Pergunta>(null);

  const camara = useRef<HTMLInputElement>(null);
  const galeria = useRef<HTMLInputElement>(null);
  // A ordem segue a escolha, não a chegada: guarda-se ao entrar na fila
  const ordens = useRef(new Map<string, number>());
  const ordemSeguinte = useRef(0);

  const carregar = useCallback(() => {
    if (!Number.isInteger(id)) {
      setErroLeitura('Este álbum não existe. Volta à galeria.');
      return;
    }
    setErroLeitura(null);
    lerAlbum(id).then(
      (a) => {
        setAlbum(a);
        setCampos({ titulo: a.titulo, subtitulo: a.subtitulo, data: a.data, escalao: a.escalao });
        ordemSeguinte.current = Math.max(ordemSeguinte.current, ...a.fotos.map((f) => f.ordem + 1), 0);
      },
      (e: Error) => setErroLeitura(e.message),
    );
  }, [id]);
  useEffect(carregar, [carregar]);

  const concluir = useCallback(
    async (foto: FotoEnviada, chave: string) => {
      const linha = await juntarFoto(id, {
        caminho: foto.caminho,
        caminho_mini: foto.caminhoMini,
        largura: foto.largura,
        altura: foto.altura,
        ordem: ordens.current.get(chave) ?? ordemSeguinte.current++,
      });
      ordens.current.delete(chave);
      setAlbum((a) => a && { ...a, fotos: [...a.fotos, linha].sort((x, y) => x.ordem - y.ordem || x.id - y.id) });
    },
    [id],
  );
  const fila = useFilaDeEnvio(`albuns/${id}`, true, concluir);

  const escolherFicheiros = (e: React.ChangeEvent<HTMLInputElement>) => {
    const ficheiros = [...(e.target.files ?? [])];
    // Limpa para a mesma fotografia poder ser escolhida outra vez
    e.target.value = '';
    if (!ficheiros.length) return;
    fila.juntar(ficheiros).forEach((chave) => ordens.current.set(chave, ordemSeguinte.current++));
  };

  const sair = () => navegar(`${BASE}/galeria`);
  const pedirSaida = () => (fila.aTrabalhar || (album && campos && !iguais(campos, album)) ? setPergunta('sair') : sair());

  const fazer = async (rotulo: string, acao: () => Promise<void>, feito: string) => {
    setOcupado(rotulo);
    try {
      await acao();
      avisar(feito);
      return true;
    } catch (e) {
      avisar((e as Error).message, true);
      return false;
    } finally {
      setOcupado(false);
    }
  };

  if (erroLeitura || !album || !campos) {
    return (
      <Ecra topo={<Topo titulo="Álbum" voltar={{ rotulo: 'Voltar à galeria', onClick: sair }} />}>
        {erroLeitura ? (
          <CaixaErro texto={erroLeitura} tentar={Number.isInteger(id) ? carregar : undefined} />
        ) : (
          <div role="status" aria-label="A carregar o álbum" className="aspect-[4/3] rounded-lg bg-bone-200 motion-safe:animate-pulse" />
        )}
      </Ecra>
    );
  }

  const capa = capaDoAlbum(album);
  const total = album.fotos.length;
  const mudouDetalhes = !iguais(campos, album);
  const aSubir = fila.itens.filter((i) => i.fase !== 'falhou').length;

  const publicar = (publicado: boolean) =>
    fazer(
      publicado ? 'A publicar…' : 'A esconder…',
      async () => {
        await mudarAlbum(album.id, { publicado });
        setAlbum({ ...album, publicado });
      },
      publicado ? 'Álbum publicado. Já aparece na galeria do site.' : 'Álbum escondido. Saiu do site.',
    );

  const guardarDetalhes = async () => {
    const erros = validarAlbum(campos);
    setErrosCampos(erros);
    if (Object.keys(erros).length) return;
    const limpos = { ...campos, titulo: campos.titulo.trim(), subtitulo: campos.subtitulo.trim() };
    await fazer(
      'A guardar…',
      async () => {
        await mudarAlbum(album.id, limpos);
        setAlbum({ ...album, ...limpos });
        setCampos(limpos);
      },
      'Detalhes guardados.',
    );
  };

  const usarComoCapa = async (foto: FotoAlbum) => {
    const ok = await fazer(
      'A mudar a capa…',
      async () => {
        await mudarAlbum(album.id, { capa_id: foto.id });
        setAlbum({ ...album, capa_id: foto.id });
      },
      'Capa do álbum mudada.',
    );
    if (ok) setAberta(null);
  };

  const apagarEscolhidas = async (lista: FotoAlbum[]) => {
    const ids = new Set(lista.map((f) => f.id));
    const ok = await fazer(
      'A apagar…',
      async () => {
        await apagarFotos(lista);
        setAlbum((a) => a && { ...a, fotos: a.fotos.filter((f) => !ids.has(f.id)), capa_id: a.capa_id && ids.has(a.capa_id) ? null : a.capa_id });
      },
      lista.length === 1 ? 'Fotografia apagada.' : `${lista.length} fotografias apagadas.`,
    );
    if (ok) {
      setPergunta(null);
      setAberta(null);
      setAEscolher(false);
      setEscolhidas(new Set());
    }
  };

  const apagarTudo = async () => {
    const ok = await fazer('A apagar…', () => apagarAlbum(album), 'Álbum apagado.');
    if (ok) navegar(`${BASE}/galeria`, { replace: true });
  };

  const alternar = (foto: FotoAlbum) =>
    setEscolhidas((s) => {
      const nova = new Set(s);
      if (nova.has(foto.id)) nova.delete(foto.id);
      else nova.add(foto.id);
      return nova;
    });

  const barra = aEscolher ? (
    <>
      <Botao
        variante="secundario"
        className="flex-1"
        onClick={() => {
          setAEscolher(false);
          setEscolhidas(new Set());
        }}
      >
        Cancelar
      </Botao>
      <Botao variante="perigo" className="flex-1" disabled={!escolhidas.size} onClick={() => setPergunta('fotos')}>
        Apagar {escolhidas.size || ''}
      </Botao>
    </>
  ) : (
    <>
      <Botao variante="secundario" className="w-[124px] shrink-0" onClick={() => camara.current?.click()}>
        <Camera size={20} aria-hidden="true" />
        Câmara
      </Botao>
      <Botao className="flex-1" onClick={() => galeria.current?.click()}>
        <ImagePlus size={20} aria-hidden="true" />
        Escolher
      </Botao>
    </>
  );

  return (
    <Ecra topo={<Topo titulo={album.subtitulo} voltar={{ rotulo: 'Voltar à galeria', onClick: pedirSaida }} />} barra={barra}>
      <input ref={camara} type="file" accept="image/*" capture="environment" className="hidden" onChange={escolherFicheiros} />
      <input ref={galeria} type="file" accept="image/*" multiple className="hidden" onChange={escolherFicheiros} />

      <div className="flex flex-col gap-3 rounded-lg bg-white p-4 shadow-[inset_0_0_0_1px_#dfe5ef]">
        <div className="flex items-center gap-2.5">
          <Estado ligado={album.publicado} sim="Publicado" nao="Rascunho" />
          <span className="text-[14.5px] leading-snug text-mut">
            {/* O site só mostra álbuns com fotografias */}
            {album.publicado ? (total ? 'Está na galeria do site.' : 'Sem fotografias, não aparece no site.') : 'Ainda não aparece no site.'}
          </span>
        </div>
        {album.publicado ? (
          <div className="flex gap-2.5">
            <a
              href={`/galeria/${album.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 font-display text-[14px] font-semibold uppercase tracking-[0.05em] text-white hover:bg-navy-800 ${FOCO}`}
            >
              <ExternalLink size={17} aria-hidden="true" />
              Ver no site
            </a>
            <Botao
              variante="secundario"
              pequeno
              className="flex-1"
              onClick={() => publicar(false)}
              disabled={!!ocupado}
              aEsperar={ocupado === 'A esconder…' && ocupado}
            >
              Esconder
            </Botao>
          </div>
        ) : (
          <>
            <Botao onClick={() => publicar(true)} disabled={!total || !!ocupado} aEsperar={ocupado === 'A publicar…' && ocupado}>
              Publicar álbum
            </Botao>
            {!total && <p className="text-[13.5px] leading-snug text-mut">Junta pelo menos uma fotografia para poder publicar.</p>}
          </>
        )}
      </div>

      <Seccao
        titulo={`Fotografias · ${total}`}
        extra={
          total > 0 &&
          !aEscolher && (
            <Botao variante="secundario" pequeno onClick={() => setAEscolher(true)}>
              Selecionar
            </Botao>
          )
        }
      >
        <div aria-live="polite" className="empty:hidden">
          {aSubir > 0 && (
            <p className="rounded-lg bg-navy-900 px-4 py-3 text-[14.5px] font-semibold leading-snug text-white">
              A enviar {fotografias(aSubir)}. Não feches esta página até acabar.
            </p>
          )}
        </div>
        {fila.falhadas > 0 && (
          <div className="flex flex-col gap-2.5 rounded-lg bg-white p-3.5 shadow-[inset_0_0_0_1px_rgba(180,35,24,0.35)]">
            <p className="text-[14.5px] font-semibold leading-snug text-[#8f1c13]">
              {fila.falhadas === 1 ? '1 fotografia não subiu.' : `${fila.falhadas} fotografias não subiram.`} Toca numa para ver porquê.
            </p>
            <Botao variante="secundario" pequeno onClick={() => fila.repetir()}>
              <RotateCcw size={17} aria-hidden="true" />
              Repetir as que falharam
            </Botao>
          </div>
        )}
        {aEscolher && (
          <p className="text-[14.5px] text-mut">{escolhidas.size ? `${fotografias(escolhidas.size)} ${escolhidas.size === 1 ? 'escolhida' : 'escolhidas'}.` : 'Toca nas fotografias a apagar.'}</p>
        )}

        {total || fila.itens.length ? (
          <ul className="grid grid-cols-3 gap-1.5">
            {album.fotos.map((foto, n) => {
              const eCapa = capa?.id === foto.id;
              const escolhida = escolhidas.has(foto.id);
              return (
                <li key={foto.id}>
                  <button
                    type="button"
                    onClick={() => (aEscolher ? alternar(foto) : setAberta(foto))}
                    aria-pressed={aEscolher ? escolhida : undefined}
                    aria-label={`Fotografia ${n + 1}${eCapa ? ', capa do álbum' : ''}`}
                    className={`relative block aspect-square w-full overflow-hidden rounded-md bg-bone-200 ${FOCO}`}
                  >
                    <img src={urlPublico(foto.caminho_mini ?? foto.caminho)} alt="" loading="lazy" className="size-full object-cover" />
                    {eCapa && (
                      <span className="absolute left-1.5 top-1.5 rounded bg-yellow-400 px-1.5 py-1 text-[10.5px] font-bold uppercase leading-none tracking-[0.06em] text-navy-950">
                        Capa
                      </span>
                    )}
                    {aEscolher && (
                      <span
                        aria-hidden="true"
                        className={`absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full ${
                          escolhida ? 'bg-navy-900 text-white' : 'bg-white/85 shadow-[inset_0_0_0_1.5px_#032d61]'
                        }`}
                      >
                        {escolhida && <Check size={17} strokeWidth={3} />}
                      </span>
                    )}
                    {escolhida && <span aria-hidden="true" className="absolute inset-0 rounded-md shadow-[inset_0_0_0_3px_#032d61]" />}
                  </button>
                </li>
              );
            })}
            {fila.itens.map((envio) => (
              <li key={envio.chave}>
                <MosaicoEnvio envio={envio} abrir={() => setFalhadaAberta(envio)} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-lg bg-white px-4 py-6 text-center text-[15px] leading-snug text-mut shadow-[inset_0_0_0_1px_#dfe5ef]">
            Ainda sem fotografias. Usa a câmara ou escolhe-as do telemóvel com os botões em baixo.
          </p>
        )}
      </Seccao>

      <Seccao titulo="Detalhes">
        <FormAlbum
          campos={campos}
          mudar={(c) => {
            setCampos(c);
            // Depois do primeiro aviso, cada erro sai assim que o campo fica certo
            if (Object.keys(errosCampos).length) setErrosCampos(validarAlbum(c));
          }}
          erros={errosCampos}
        />
        <Botao variante="secundario" onClick={guardarDetalhes} disabled={!mudouDetalhes || !!ocupado} aEsperar={ocupado === 'A guardar…' && ocupado}>
          {mudouDetalhes ? 'Guardar detalhes' : 'Detalhes guardados'}
        </Botao>
      </Seccao>

      <Botao variante="perigoSuave" onClick={() => setPergunta('album')} disabled={fila.aTrabalhar}>
        Apagar álbum
      </Botao>

      <Folha
        titulo={aberta ? `Fotografia ${album.fotos.findIndex((f) => f.id === aberta.id) + 1} de ${total}` : ''}
        aberta={!!aberta && pergunta !== 'foto'}
        fechar={() => setAberta(null)}
      >
        {aberta && (
          <>
            <img
              src={urlPublico(aberta.caminho_mini ?? aberta.caminho)}
              alt=""
              className="max-h-[38dvh] w-full rounded-lg bg-bone-200 object-contain"
            />
            <div className="flex flex-col gap-2.5">
              <Botao
                onClick={() => usarComoCapa(aberta)}
                disabled={capa?.id === aberta.id}
                aEsperar={ocupado === 'A mudar a capa…' && ocupado}
              >
                {capa?.id === aberta.id ? 'Já é a capa do álbum' : 'Usar como capa'}
              </Botao>
              <Botao variante="perigoSuave" onClick={() => setPergunta('foto')}>
                Apagar fotografia
              </Botao>
              <Botao variante="secundario" onClick={() => setAberta(null)}>
                Fechar
              </Botao>
            </div>
          </>
        )}
      </Folha>

      <FolhaFalhada
        envio={falhadaAberta}
        fechar={() => setFalhadaAberta(null)}
        repetir={() => falhadaAberta && fila.repetir(falhadaAberta.chave)}
        desistir={() => falhadaAberta && fila.tirar(falhadaAberta.chave)}
      />

      <Confirmar
        aberta={pergunta === 'foto'}
        titulo="Apagar esta fotografia?"
        texto="Sai do álbum e do site. Não dá para desfazer."
        confirmar="Apagar fotografia"
        fechar={() => setPergunta(null)}
        aoConfirmar={() => aberta && apagarEscolhidas([aberta])}
        aEsperar={pergunta === 'foto' && ocupado}
      />
      <Confirmar
        aberta={pergunta === 'fotos'}
        titulo={`Apagar ${fotografias(escolhidas.size)}?`}
        texto="Saem do álbum e do site. Não dá para desfazer."
        confirmar="Apagar"
        fechar={() => setPergunta(null)}
        aoConfirmar={() => apagarEscolhidas(album.fotos.filter((f) => escolhidas.has(f.id)))}
        aEsperar={pergunta === 'fotos' && ocupado}
      />
      <Confirmar
        aberta={pergunta === 'album'}
        titulo="Apagar o álbum?"
        texto={`«${album.subtitulo}» e ${total === 1 ? 'a fotografia saem' : `as ${total} fotografias saem`} do site. Não dá para desfazer.`}
        confirmar="Apagar álbum"
        fechar={() => setPergunta(null)}
        aoConfirmar={apagarTudo}
        aEsperar={pergunta === 'album' && ocupado}
      />
      <Confirmar
        aberta={pergunta === 'sair'}
        titulo="Sair deste álbum?"
        texto={
          fila.aTrabalhar
            ? 'Ainda há fotografias a subir. Se saíres agora, as que faltam podem não chegar ao álbum.'
            : 'Os detalhes que mudaste ainda não foram guardados.'
        }
        confirmar="Sair na mesma"
        fechar={() => setPergunta(null)}
        aoConfirmar={sair}
      />
    </Ecra>
  );
}
