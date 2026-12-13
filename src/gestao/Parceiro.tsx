import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apagarParceiro, guardarParceiro, lerParceiro } from './dadosParceiros';
import {
  CAMPOS_NOVO,
  ESTADOS,
  NIVEIS,
  camposDe,
  corNormal,
  paraGravar,
  validarParceiro,
  type CamposParceiro,
  type ErrosParceiro,
  type Parceiro,
} from './parceirosRegras';
import { FotosDoItem, useFotosDoItem } from './FotosItem';
import { AreaTexto, BASE, Botao, CaixaErro, Campo, Confirmar, Ecra, FOCO, Interruptor, Opcao, Opcoes, Seccao, Topo, useAvisar } from './ui';

const LISTA = `${BASE}/parceiros`;

type CampoTexto = Exclude<keyof CamposParceiro, 'nivel' | 'na_cup' | 'estado'>;

const iguais = (a: CamposParceiro, b: CamposParceiro) => (Object.keys(a) as (keyof CamposParceiro)[]).every((k) => a[k] === b[k]);

const AJUDA_ESTADO = {
  ativo: 'Aparece no site.',
  por_renovar: 'Continua no site enquanto se renova o acordo.',
  terminado: 'Fica guardado aqui, mas sai do site.',
};

// As caixas de texto da casa são altas, para notícias; aqui chega menos
const AREA_CURTA = { minHeight: 112 };

export function ParceiroEditor() {
  const { id: param } = useParams();
  const novo = param === undefined;
  const id = Number(param);
  const navegar = useNavigate();
  const avisar = useAvisar();
  const fotos = useFotosDoItem('parceiros');
  const { iniciar } = fotos;

  const [guardado, setGuardado] = useState<Parceiro | null>(null);
  const [base, setBase] = useState<CamposParceiro | null>(novo ? CAMPOS_NOVO : null);
  const [campos, setCampos] = useState<CamposParceiro | null>(base);
  const [erroLeitura, setErroLeitura] = useState<string | null>(null);
  const [erros, setErros] = useState<ErrosParceiro>({});
  const [ocupado, setOcupado] = useState<string | false>(false);
  const [pergunta, setPergunta] = useState<'apagar' | 'sair' | null>(null);

  const carregar = useCallback(() => {
    if (novo) return;
    if (!Number.isInteger(id)) {
      setErroLeitura('Este parceiro não existe. Volta à lista.');
      return;
    }
    setErroLeitura(null);
    lerParceiro(id).then(
      (p) => {
        setGuardado(p);
        setBase(camposDe(p));
        setCampos(camposDe(p));
        iniciar(p.logo ? [p.logo] : []);
      },
      (e: Error) => setErroLeitura(e.message),
    );
  }, [novo, id, iniciar]);
  useEffect(carregar, [carregar]);

  const sair = () => navegar(LISTA);
  const mudou = !!campos && !!base && (!iguais(campos, base) || fotos.mudaram);
  const pedirSaida = () => (mudou || fotos.fila.aTrabalhar ? setPergunta('sair') : sair());

  if (erroLeitura || !campos || !base) {
    return (
      <Ecra topo={<Topo titulo="Parceiro" voltar={{ rotulo: 'Voltar aos parceiros', onClick: sair }} />}>
        {erroLeitura ? (
          <CaixaErro texto={erroLeitura} tentar={Number.isInteger(id) ? carregar : undefined} />
        ) : (
          <div role="status" aria-label="A carregar o parceiro" className="flex flex-col gap-4">
            <div className="h-12 rounded-lg bg-bone-200 motion-safe:animate-pulse" />
            <div className="aspect-[3/1] rounded-lg bg-bone-200 motion-safe:animate-pulse" />
          </div>
        )}
      </Ecra>
    );
  }

  const mudar = (m: Partial<CamposParceiro>) => {
    setCampos({ ...campos, ...m });
    // Quem mexe num campo deixa de ver o erro dele
    setErros((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in m))));
  };

  /** Liga um campo de texto ao estado */
  const texto = (k: CampoTexto) => ({
    value: campos[k],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => mudar({ [k]: e.target.value }),
    erro: erros[k],
  });

  const guardar = async () => {
    const encontrados = validarParceiro(campos);
    if (fotos.fila.falhadas) encontrados.fotos = 'O logótipo não subiu: toca nele para repetir ou desistir.';
    else if (fotos.fotos.length > 1) encontrados.fotos = 'Fica só um logótipo: toca nos outros e tira-os.';
    setErros(encontrados);
    if (Object.keys(encontrados).length) {
      avisar('Falta corrigir o que está assinalado a vermelho.', true);
      return;
    }

    const { publico, privado } = paraGravar(campos);
    setOcupado('A guardar…');
    try {
      const { parceiro: p } = await fotos.guardar(async () => {
        const parceiro = await guardarParceiro(guardado?.id ?? null, { ...publico, logo: fotos.caminhos[0] ?? null }, privado);
        return { parceiro, fotos: parceiro.logo ? [parceiro.logo] : [] };
      });
      avisar(
        p.estado === 'terminado' && guardado && guardado.estado !== 'terminado' ? 'Parceiro guardado. Saiu do site.' : 'Parceiro guardado.',
      );
      // Saiu do editor enquanto gravava: o aviso chega, mas não se volta para trás
      if (!fotos.naPagina()) return;
      setGuardado(p);
      setBase(camposDe(p));
      setCampos(camposDe(p));
      if (novo) navegar(`${LISTA}/${p.id}`, { replace: true });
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
      await apagarParceiro(guardado);
      avisar('Parceiro apagado.');
      navegar(LISTA, { replace: true });
    } catch (e) {
      avisar((e as Error).message, true);
      setOcupado(false);
    }
  };

  const aSubir = fotos.fila.aTrabalhar;

  return (
    <Ecra
      topo={<Topo titulo={novo ? 'Novo parceiro' : 'Parceiro'} voltar={{ rotulo: 'Voltar aos parceiros', onClick: pedirSaida }} />}
      barra={
        <Botao
          className="w-full"
          onClick={guardar}
          disabled={(!mudou && !novo) || aSubir}
          aEsperar={(ocupado === 'A guardar…' && ocupado) || (aSubir && 'A enviar o logótipo…')}
        >
          {!mudou && !novo ? 'Tudo guardado' : 'Guardar'}
        </Botao>
      }
    >
      <Seccao titulo="Aparece no site">
        <div className="flex flex-col gap-5">
          <Campo rotulo="Nome" {...texto('nome')} maxLength={120} />
          <Campo
            rotulo="Sítio na internet"
            {...texto('sitio')}
            ajuda="Opcional. O logótipo no site abre este endereço."
            type="url"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            placeholder="www.empresa.pt"
            maxLength={300}
          />
          <Opcoes
            rotulo="Nível"
            ajuda={
              campos.nivel
                ? 'O nível decide o lugar na lista da época.'
                : campos.na_cup
                  ? 'Sem nível, só aparece na ADSR Cup.'
                  : 'Sem nível e fora da Cup, não aparece em lado nenhum do site.'
            }
          >
            {NIVEIS.map((n) => (
              <Opcao key={n} ligada={campos.nivel === n} onClick={() => mudar({ nivel: n })}>
                {n}
              </Opcao>
            ))}
            <Opcao ligada={campos.nivel === null} onClick={() => mudar({ nivel: null })}>
              Sem nível
            </Opcao>
          </Opcoes>
          <Interruptor
            rotulo="Também na ADSR Cup"
            descricao={campos.na_cup ? 'Aparece entre os parceiros da ADSR Cup.' : 'Não aparece na ADSR Cup.'}
            ligado={campos.na_cup}
            onChange={(na_cup) => mudar({ na_cup })}
          />
          <Opcoes rotulo="Estado" ajuda={AJUDA_ESTADO[campos.estado]}>
            {ESTADOS.map((e) => (
              <Opcao key={e.valor} ligada={campos.estado === e.valor} onClick={() => mudar({ estado: e.valor })}>
                {e.rotulo}
              </Opcao>
            ))}
          </Opcoes>
          <Campo
            rotulo="Ordem"
            {...texto('ordem')}
            ajuda="No mesmo nível, os números mais baixos aparecem primeiro."
            inputMode="numeric"
            autoComplete="off"
            maxLength={7}
          />
        </div>
      </Seccao>

      <div className="flex flex-col gap-3.5">
        <FotosDoItem estado={fotos} primeira="Logótipo" ajuda="Uma só imagem: o logótipo que aparece no site." erro={erros.fotos} />
        <div className="flex items-start gap-2.5">
          <div className="min-w-0 flex-1">
            <Campo
              rotulo="Cor de fundo"
              {...texto('fundo')}
              ajuda="Só para logótipos brancos. Em branco, fica sem cor."
              autoCapitalize="none"
              autoComplete="off"
              placeholder="#032d61"
              maxLength={7}
            />
          </div>
          {/* À altura da caixa, por baixo do rótulo */}
          <input
            type="color"
            aria-label="Escolher a cor de fundo"
            value={corNormal(campos.fundo) ?? '#ffffff'}
            onChange={(e) => mudar({ fundo: e.target.value })}
            className={`mt-[27px] h-12 w-14 shrink-0 cursor-pointer rounded-lg border border-[#cfd8e6] bg-white p-1 ${FOCO}`}
          />
        </div>
      </div>

      <Seccao titulo="Só a gestão vê">
        <p className="-mt-1.5 text-[13.5px] leading-snug text-mut">Nada desta parte aparece no site.</p>
        <div className="flex flex-col gap-5">
          <Campo rotulo="Pessoa de contacto" {...texto('contacto_nome')} autoComplete="off" maxLength={120} />
          <Campo rotulo="Telefone" {...texto('contacto_telefone')} type="tel" inputMode="tel" autoComplete="off" maxLength={40} />
          <Campo
            rotulo="Email"
            {...texto('contacto_email')}
            type="email"
            inputMode="email"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            maxLength={200}
          />
          <Campo
            rotulo="Valor do apoio em euros"
            {...texto('valor')}
            ajuda="Como 1500 ou 250,50. Em branco, se não há dinheiro."
            inputMode="decimal"
            autoComplete="off"
            maxLength={12}
          />
          <AreaTexto
            rotulo="Apoio em material ou serviços"
            {...texto('apoio')}
            ajuda="Equipamentos, transporte, refeições..."
            style={AREA_CURTA}
            maxLength={2000}
          />
          <div className="grid grid-cols-2 gap-3">
            <Campo rotulo="Início do acordo" {...texto('inicio')} type="date" />
            <Campo rotulo="Fim do acordo" {...texto('fim')} type="date" min={campos.inicio || undefined} />
          </div>
          <AreaTexto rotulo="Notas" {...texto('notas')} style={AREA_CURTA} maxLength={4000} />
        </div>
      </Seccao>

      {guardado && (
        <Botao variante="perigoSuave" onClick={() => setPergunta('apagar')} disabled={aSubir || !!ocupado}>
          Apagar parceiro
        </Botao>
      )}

      <Confirmar
        aberta={pergunta === 'apagar'}
        titulo="Apagar o parceiro?"
        texto={`«${guardado?.nome ?? ''}», o logótipo e a ficha interna saem ${guardado?.estado === 'terminado' ? 'da gestão' : 'do site e da gestão'}. Não dá para desfazer. Para o tirar só do site, muda o estado para Terminado.`}
        confirmar="Apagar parceiro"
        fechar={() => setPergunta(null)}
        aoConfirmar={apagar}
        aEsperar={pergunta === 'apagar' && ocupado}
      />
      <Confirmar
        aberta={pergunta === 'sair'}
        titulo="Sair sem guardar?"
        texto={
          aSubir
            ? 'O logótipo ainda está a subir e o que mudaste neste parceiro não foi guardado.'
            : 'O que mudaste neste parceiro ainda não foi guardado e perde-se.'
        }
        confirmar="Sair sem guardar"
        fechar={() => setPergunta(null)}
        aoConfirmar={sair}
      />
    </Ecra>
  );
}
