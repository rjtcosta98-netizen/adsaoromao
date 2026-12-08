import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle, ChevronDown, Loader2, MailCheck, Phone, Send } from 'lucide-react';
import { Band, Btn, Card } from '../ui/kit';
import { EMAIL, TELEFONE } from './dados';

// Os mesmos assuntos e o mesmo envio (formsubmit para o email geral) da página antiga
const SUBJECTS = [
  { value: 'geral', label: 'Informações gerais' },
  { value: 'inscricao', label: 'Inscrição de atleta' },
  { value: 'socios', label: 'Sócios / Quotas' },
  { value: 'loja', label: 'Loja / Encomendas' },
  { value: 'media', label: 'Comunicação / Media' },
  { value: 'outro', label: 'Outro assunto' },
];

const subjectLabels: Record<string, string> = {
  geral: 'Informações Gerais',
  inscricao: 'Inscrição de Atleta',
  socios: 'Sócios / Quotas',
  loja: 'Loja / Encomendas',
  media: 'Comunicação / Media',
  outro: 'Outro Assunto',
};

const VAZIO = { name: '', email: '', phone: '', subject: 'geral', message: '' };

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900';
const CAMPO =
  'w-full rounded-md bg-white px-3.5 text-sm text-ink placeholder:text-[#5b6788] shadow-[inset_0_0_0_1px_#d3dbe8] outline-none transition-shadow focus:shadow-[inset_0_0_0_2px_#032d61]';

const Rotulo: React.FC<{ htmlFor: string; opcional?: boolean; children: React.ReactNode }> = ({ htmlFor, opcional, children }) => (
  <label htmlFor={htmlFor} className="text-[13px] font-semibold leading-none text-[#22304a]">
    {children}
    {opcional ? (
      <span className="font-medium text-mut"> (opcional)</span>
    ) : (
      <span aria-hidden="true" className="text-[#b42318]"> *</span>
    )}
  </label>
);

const DEPOIS = [
  { icon: Send, texto: `A mensagem segue para a direção do clube, em ${EMAIL}.` },
  { icon: MailCheck, texto: 'Recebes logo uma cópia no teu email.' },
  { icon: Phone, texto: `A direção responde para o email que indicaste. Se for urgente, liga para a secretaria: ${TELEFONE}.` },
];

/** Formulário para o que não cabe em nenhum assunto */
export const Formulario: React.FC = () => {
  const [formData, setFormData] = useState(VAZIO);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  // O foco segue o que aparece: o aviso de envio e, ao recomeçar, o primeiro campo
  const enviadoRef = useRef<HTMLHeadingElement>(null);
  const nomeRef = useRef<HTMLInputElement>(null);
  const recomecar = useRef(false);

  useEffect(() => {
    if (status === 'success') enviadoRef.current?.focus();
    if (status === 'idle' && recomecar.current) {
      recomecar.current = false;
      nomeRef.current?.focus();
    }
  }, [status]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setStatus('error');
      setErrorMessage('Por favor preenche todos os campos obrigatórios.');
      return;
    }

    setStatus('sending');
    setErrorMessage('');

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `[ADSR Contacto] ${subjectLabels[formData.subject] || formData.subject} - ${formData.name}`,
          _cc: formData.email,
          _template: 'table',
          Nome: formData.name,
          Email: formData.email,
          Telefone: formData.phone || 'Não indicado',
          Assunto: subjectLabels[formData.subject] || formData.subject,
          Mensagem: formData.message,
        }),
      });

      if (!res.ok) {
        throw new Error('Erro ao enviar mensagem.');
      }

      setStatus('success');
      setFormData(VAZIO);
    } catch (err: unknown) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao enviar. Tenta novamente.');
    }
  };

  return (
    <Band tom="bone" id="escreve-nos">
      <div className="grid items-start gap-12 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card className="p-6 md:p-8">
          {status === 'success' ? (
            <div className="flex flex-col items-start gap-4 py-6">
              <CheckCircle size={36} aria-hidden="true" className="text-green-700" />
              <h2
                ref={enviadoRef}
                id="contacto-enviado"
                tabIndex={-1}
                className="font-display text-[26px] font-bold uppercase leading-none text-navy-900 outline-none md:text-[34px]"
              >
                Mensagem enviada
              </h2>
              <p className="max-w-[52ch] text-mut">
                Obrigado pelo teu contacto. A direção da ADSR irá responder brevemente para o email indicado.
              </p>
              <Btn
                variant="navy"
                className="focus-visible:!outline-navy-900"
                onClick={() => {
                  recomecar.current = true;
                  setStatus('idle');
                }}
              >
                Enviar nova mensagem
              </Btn>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
              <h2 className="font-display text-[26px] font-bold uppercase leading-none text-navy-900 md:text-[34px]">Escreve-nos</h2>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="flex flex-col gap-[7px]">
                  <Rotulo htmlFor="contacto-nome">Nome completo</Rotulo>
                  <input ref={nomeRef} id="contacto-nome" type="text" name="name" autoComplete="name" value={formData.name} onChange={handleChange} placeholder="O teu nome" required className={`h-[46px] ${CAMPO}`} />
                </div>
                <div className="flex flex-col gap-[7px]">
                  <Rotulo htmlFor="contacto-email">Email</Rotulo>
                  <input id="contacto-email" type="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} placeholder="teu.email@exemplo.com" required className={`h-[46px] ${CAMPO}`} />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="flex flex-col gap-[7px]">
                  <Rotulo htmlFor="contacto-telefone" opcional>Telefone</Rotulo>
                  <input id="contacto-telefone" type="tel" name="phone" autoComplete="tel" value={formData.phone} onChange={handleChange} placeholder="+351 912 345 678" className={`h-[46px] tabular-nums ${CAMPO}`} />
                </div>
                <div className="flex flex-col gap-[7px]">
                  <Rotulo htmlFor="contacto-assunto">Assunto</Rotulo>
                  <div className="relative">
                    <select id="contacto-assunto" name="subject" value={formData.subject} onChange={handleChange} className={`h-[46px] appearance-none pr-10 ${CAMPO}`}>
                      {SUBJECTS.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                    <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-navy-900" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-[7px]">
                <Rotulo htmlFor="contacto-mensagem">Mensagem</Rotulo>
                <textarea id="contacto-mensagem" name="message" value={formData.message} onChange={handleChange} rows={5} required placeholder="Descreve o motivo do teu contacto..." className={`min-h-[130px] resize-y py-3 ${CAMPO}`} />
              </div>

              {status === 'error' && (
                <div role="alert" className="flex items-center gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  <AlertCircle size={18} aria-hidden="true" className="shrink-0" />
                  <p>{errorMessage}</p>
                </div>
              )}

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md bg-navy-900 px-[22px] py-[15px] font-display text-sm font-semibold uppercase leading-none tracking-[0.06em] text-white transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-70 ${FOCO}`}
                >
                  {status === 'sending' ? (
                    <>
                      <Loader2 size={17} aria-hidden="true" className="motion-safe:animate-spin" />
                      A enviar...
                    </>
                  ) : (
                    <>
                      Enviar mensagem
                      <Send size={16} aria-hidden="true" />
                    </>
                  )}
                </button>
                <span className="text-[13px] text-mut">Respondemos até 48 horas úteis.</span>
              </div>

              <p className="text-[13px] text-mut">
                Ao enviar, aceitas a{' '}
                <Link to="/privacidade" className={`rounded underline underline-offset-2 hover:text-navy-900 ${FOCO}`}>
                  Política de Privacidade
                </Link>
                . Recebes uma cópia da mensagem no teu email.
              </p>
            </form>
          )}
        </Card>

        <div className="flex flex-col gap-[18px]">
          <h3 className="font-display text-xl font-semibold uppercase leading-none text-navy-900">O que acontece depois</h3>
          <ul className="flex flex-col gap-[18px]">
            {DEPOIS.map(({ icon: Icon, texto }) => (
              <li key={texto} className="flex items-start gap-3.5">
                <span className="grid h-10 w-10 flex-none place-items-center rounded-lg bg-[#e9eef8] text-navy-900">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <p className="max-w-[48ch] pt-[9px] leading-snug">{texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Band>
  );
};
