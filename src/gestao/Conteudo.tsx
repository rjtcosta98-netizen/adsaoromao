import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Chave } from '@/lib/reservas';
import { guardar, ler } from './conteudos';
import { Editor } from './editor/Editor';
import { limpar, pastaSegura, validar } from './editor/logica';
import { PAGINAS } from './esquemas';
import { BASE, Botao, CaixaErro, Confirmar, Ecra, ListaACarregar, Topo, useAvisar } from './ui';

/** Uma parte do site da tabela `conteudos` (mais/:chave), no editor do esquema dela */
export function Conteudo() {
  const { chave = '' } = useParams();
  // key: mudar de chave sem sair do ecrã recomeça do zero, sem levar o que se lia da outra
  return <ConteudoDe key={chave} param={chave} />;
}

function ConteudoDe({ param }: { param: string }) {
  // O router costuma entregar o parâmetro já descodificado; a forma codificada cobre o resto
  const chave = Object.keys(PAGINAS).find((k) => k === param || encodeURIComponent(k) === param) as Chave | undefined;
  const pagina = chave ? PAGINAS[chave] : undefined;
  const navegar = useNavigate();
  const avisar = useAvisar();

  const [doc, setDoc] = useState<unknown>(undefined);
  const [base, setBase] = useState<unknown>(undefined);
  const [lidoEm, setLidoEm] = useState<string | null>(null);
  const [erroLeitura, setErroLeitura] = useState<string | null>(null);
  const [envios, setEnvios] = useState(0);
  const [aGuardar, setAGuardar] = useState(false);
  const [perguntaSair, setPerguntaSair] = useState(false);

  const carregar = useCallback(() => {
    if (!chave) return;
    setErroLeitura(null);
    ler(chave).then(
      (l) => {
        setDoc(l.dados);
        setBase(l.dados);
        setLidoEm(l.lidoEm);
      },
      (e: Error) => setErroLeitura(e.message),
    );
  }, [chave]);
  useEffect(carregar, [carregar]);

  const contarEnvio = useCallback((delta: 1 | -1) => setEnvios((n) => n + delta), []);

  const sair = () => navegar(`${BASE}/mais`);
  // shortcut: compara o documento inteiro em cada render; chega para dezenas de KB, memoizar se ficar lento
  const mudou = JSON.stringify(doc) !== JSON.stringify(base);
  const pedirSaida = () => (mudou || envios ? setPerguntaSair(true) : sair());
  const voltar = { rotulo: 'Voltar ao menu Mais', onClick: pedirSaida };

  if (!chave || !pagina || erroLeitura || doc === undefined) {
    return (
      <Ecra topo={<Topo titulo={pagina?.titulo ?? 'Mais'} voltar={voltar} />}>
        {!pagina ? (
          <CaixaErro texto="Esta parte do site não existe. Volta ao menu." />
        ) : erroLeitura ? (
          <CaixaErro texto={erroLeitura} tentar={carregar} />
        ) : (
          <ListaACarregar rotulo={`A carregar ${pagina.titulo}`} />
        )}
      </Ecra>
    );
  }

  const gravar = async () => {
    const enviado = doc;
    const problema = validar(pagina.esquema, enviado, enviado);
    if (problema) {
      avisar(problema, true);
      return;
    }
    const limpo = limpar(pagina.esquema, enviado);
    setAGuardar(true);
    try {
      setLidoEm(await guardar(chave, limpo, lidoEm));
      setBase(limpo);
      // O que se mudou enquanto gravava fica por guardar
      setDoc((d: unknown) => (d === enviado ? limpo : d));
      avisar('Guardado. Já está no site.');
    } catch (e) {
      avisar((e as Error).message, true);
    } finally {
      setAGuardar(false);
    }
  };

  return (
    <Ecra
      topo={<Topo titulo={pagina.titulo} voltar={voltar} />}
      barra={
        <Botao
          className="w-full"
          onClick={gravar}
          disabled={!mudou || envios > 0}
          aEsperar={(aGuardar && 'A guardar…') || (envios > 0 && 'A enviar fotografias…')}
        >
          {mudou ? 'Guardar' : 'Tudo guardado'}
        </Botao>
      }
    >
      <Editor esquema={pagina.esquema} doc={doc} setDoc={setDoc} pasta={pastaSegura(chave)} contarEnvio={contarEnvio} />

      <Confirmar
        aberta={perguntaSair}
        titulo="Sair sem guardar?"
        texto={
          envios
            ? 'Ainda há fotografias a subir e o que mudaste aqui não foi guardado.'
            : 'O que mudaste aqui ainda não foi guardado e perde-se.'
        }
        confirmar="Sair sem guardar"
        fechar={() => setPerguntaSair(false)}
        aoConfirmar={sair}
      />
    </Ecra>
  );
}
