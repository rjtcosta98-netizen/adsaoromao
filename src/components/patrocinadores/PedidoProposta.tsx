import React, { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle, CircleCheck, Loader2, Mail } from 'lucide-react';
import { Card, Wrap } from '../ui/kit';
import { LOGO_URL } from '../../constants';
import { epocaCurta } from '../../lib/epoca';
import { FOCO } from './dados';

type Estado = 'idle' | 'sending' | 'success' | 'error';

const VAZIO = { empresa: '', responsavel: '', telemovel: '', areaNegocio: '', localidade: '', email: '', mensagem: '' };
type Campo = keyof typeof VAZIO;

const CAMPOS: {
  campo: Campo;
  rotulo: string;
  placeholder: string;
  tipo?: string;
  auto?: string;
  obrigatorio?: boolean;
}[] = [
  { campo: 'empresa', rotulo: 'Empresa', placeholder: 'Nome da empresa', auto: 'organization', obrigatorio: true },
  { campo: 'responsavel', rotulo: 'Responsável', placeholder: 'O seu nome', auto: 'name' },
  { campo: 'telemovel', rotulo: 'Telemóvel', placeholder: 'O seu contacto', tipo: 'tel', auto: 'tel' },
  { campo: 'areaNegocio', rotulo: 'Área de negócio', placeholder: 'Ex.: retalho, serviços' },
  { campo: 'localidade', rotulo: 'Localidade', placeholder: 'São Romão', auto: 'address-level2' },
  { campo: 'email', rotulo: 'E-mail corporativo', placeholder: 'geral@empresa.pt', tipo: 'email', auto: 'email', obrigatorio: true },
];

const CAIXA =
  'w-full rounded-md bg-white px-3.5 text-[15px] text-ink shadow-[inset_0_0_0_1px_#d3dbe8] placeholder:text-[#5f6b80]';

/** Pedido de proposta: o mesmo envio da página anterior (formsubmit para o e-mail geral) */
export const PedidoProposta: React.FC = () => {
  const [dados, setDados] = useState(VAZIO);
  const [estado, setEstado] = useState<Estado>('idle');
  const [erro, setErro] = useState('');
  const epoca = epocaCurta();

  const mudar = (campo: Campo) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setDados((antes) => ({ ...antes, [campo]: e.target.value }));

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEstado('sending');
    setErro('');
    try {
      const res = await fetch('https://formsubmit.co/ajax/geral@adsaoromao.pt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `[ADSR Patrocínio] Proposta de ${dados.empresa}`,
          _cc: dados.email,
          _template: 'table',
          Empresa: dados.empresa,
          Responsavel: dados.responsavel,
          Email: dados.email,
          Telemovel: dados.telemovel || 'Não indicado',
          'Area de Negocio': dados.areaNegocio || 'Não indicada',
          Localidade: dados.localidade || 'Não indicada',
          Mensagem: dados.mensagem || 'Sem mensagem adicional',
        }),
      });
      if (!res.ok) throw new Error('Erro ao enviar pedido.');
      setEstado('success');
      setDados(VAZIO);
    } catch (err) {
      setEstado('error');
      setErro(err instanceof Error ? err.message : 'Erro inesperado. Tente novamente.');
    }
  };

  return (
    <section id="pedido-proposta" className="bg-navy-950 py-10 text-white md:py-16">
      <Wrap className="grid items-start gap-x-[52px] gap-y-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="flex flex-col gap-[18px]">
          <h2 className="font-display text-[clamp(30px,3.6vw,46px)] font-bold uppercase leading-none">
            Quer ser o nosso próximo parceiro?
          </h2>
          <p className="max-w-[44ch] text-base leading-relaxed text-white/[0.74]">
            Peça o dossier comercial {epoca} e descubra o plano certo para a sua empresa. Junte a sua marca à nossa.
          </p>
          <ul className="flex flex-col gap-[11px]">
            {[`Dossier comercial ${epoca}`, 'Planos flexíveis', 'Presença no estádio', 'Ativação digital'].map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-[15px]">
                <CircleCheck size={18} className="flex-none text-yellow-400" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <p className="text-sm text-white/[0.74]">
            Prefere falar?{' '}
            <a href="tel:+351968966375" className={`rounded font-semibold text-white tabular-nums hover:underline ${FOCO}`}>
              968 966 375
            </a>{' '}
            ·{' '}
            <a href="mailto:geral@adsaoromao.pt" className={`rounded font-semibold text-white hover:underline ${FOCO}`}>
              geral@adsaoromao.pt
            </a>
          </p>
        </div>

        <Card tone="dark" className="p-5 md:p-7">
          <div className="mb-5 flex items-center gap-3">
            <img src={LOGO_URL} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 flex-none object-contain" />
            <div>
              <h3 className="font-display text-xl font-bold uppercase leading-none">Pedido de proposta comercial</h3>
              <p className="mt-1 text-[13px] text-white/[0.74]">Respondemos em até 48 h úteis.</p>
            </div>
          </div>

          <form onSubmit={enviar} className="grid gap-3.5 sm:grid-cols-2">
            {CAMPOS.map(({ campo, rotulo, placeholder, tipo = 'text', auto, obrigatorio }) => (
              <div key={campo} className="flex flex-col gap-1.5">
                <label htmlFor={`pp-${campo}`} className="text-[13px] font-semibold text-white/[0.88]">
                  {rotulo}
                </label>
                <input
                  id={`pp-${campo}`}
                  name={campo}
                  type={tipo}
                  value={dados[campo]}
                  onChange={mudar(campo)}
                  placeholder={placeholder}
                  autoComplete={auto}
                  required={obrigatorio}
                  className={`h-[46px] ${CAIXA} ${FOCO}`}
                />
              </div>
            ))}
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="pp-mensagem" className="text-[13px] font-semibold text-white/[0.88]">
                Mensagem
              </label>
              <textarea
                id="pp-mensagem"
                name="mensagem"
                rows={4}
                value={dados.mensagem}
                onChange={mudar('mensagem')}
                placeholder="Como podemos colaborar?"
                className={`min-h-[100px] resize-y py-3 ${CAIXA} ${FOCO}`}
              />
            </div>

            <div className="mt-1 flex flex-col gap-x-[18px] gap-y-3 sm:col-span-2 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={estado === 'sending'}
                className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md bg-yellow-400 px-[22px] py-[15px] font-display text-sm font-semibold uppercase leading-none tracking-[0.06em] text-navy-950 transition-colors hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-60 ${FOCO}`}
              >
                {estado === 'sending' ? (
                  <>
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                    A enviar…
                  </>
                ) : (
                  <>
                    Pedir dossier {epoca}
                    <ArrowRight size={16} aria-hidden="true" />
                  </>
                )}
              </button>
              <p className="max-w-[40ch] text-[12.5px] text-white/[0.74]">
                Ao enviar, aceita ser contactado pela ADSR para efeitos comerciais.
              </p>
            </div>

            <div aria-live="polite" className="sm:col-span-2 empty:hidden">
              {estado === 'success' && (
                <p className="flex items-start gap-2 rounded-md bg-white/[0.08] p-3 text-sm">
                  <CheckCircle size={17} className="mt-0.5 flex-none text-yellow-400" aria-hidden="true" />
                  Pedido enviado com sucesso. Vai receber uma confirmação por e-mail e resposta em até 48 h úteis.
                </p>
              )}
              {estado === 'error' && (
                <p role="alert" className="flex items-start gap-2 rounded-md bg-white/[0.08] p-3 text-sm">
                  <AlertCircle size={17} className="mt-0.5 flex-none text-yellow-400" aria-hidden="true" />
                  <span>
                    {erro || 'Erro ao enviar.'} Contacte-nos diretamente:{' '}
                    <a href="mailto:geral@adsaoromao.pt" className={`rounded font-semibold underline ${FOCO}`}>
                      geral@adsaoromao.pt
                    </a>
                  </span>
                </p>
              )}
            </div>
          </form>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-white/[0.74]">
            <span className="inline-flex items-center gap-1.5">
              <Mail size={14} aria-hidden="true" />
              Confirmação por e-mail depois de enviar
            </span>
            <span className="inline-flex items-center gap-1.5">
              <AlertCircle size={14} aria-hidden="true" />
              Se falhar: geral@adsaoromao.pt
            </span>
          </div>
        </Card>
      </Wrap>
    </section>
  );
};
