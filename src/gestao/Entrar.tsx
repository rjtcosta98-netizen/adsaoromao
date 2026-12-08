import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { entrar } from './sessao';
import { Botao, FOCO } from './ui';

/** Ecrã escuro com o escudo, usado para entrar e para os avisos de acesso */
export function EcraEscuro({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div
      className="flex min-h-[100dvh] flex-col bg-navy-950 px-5 text-white [--foco:#FFD700]"
      style={{ paddingTop: 'calc(env(safe-area-inset-top) + 40px)', paddingBottom: 'calc(env(safe-area-inset-bottom) + 28px)' }}
    >
      <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col gap-8">
        <div className="flex flex-col items-start gap-5">
          <img src="/gestao/icone-192.png" alt="" width={72} height={72} className="size-[72px] rounded-2xl" />
          <h1 className="flex items-center gap-3 font-display text-[28px] font-semibold uppercase leading-none tracking-[0.01em]">
            <span aria-hidden="true" className="h-[26px] w-1 shrink-0 bg-yellow-400" />
            {titulo}
          </h1>
        </div>
        {children}
      </main>
    </div>
  );
}

const CAIXA_ESCURA =
  'h-12 w-full rounded-lg border border-white/25 bg-white px-3.5 text-[16px] text-ink placeholder:text-[#7d89a0] focus:border-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-400/60';

export function Entrar() {
  const [email, setEmail] = useState('');
  const [palavraPasse, setPalavraPasse] = useState('');
  const [ver, setVer] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aEntrar, setAEntrar] = useState(false);

  const submeter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !palavraPasse) {
      setErro('Escreve o email e a palavra-passe da tua conta.');
      return;
    }
    setErro(null);
    setAEntrar(true);
    const falha = await entrar(email, palavraPasse);
    // Correu bem: a sessão muda e este ecrã sai sozinho
    if (falha) {
      setErro(falha);
      setAEntrar(false);
    }
  };

  return (
    <EcraEscuro titulo="Gestão do site">
      <p className="-mt-3 text-[16px] leading-snug text-white/[0.78]">
        Fotografias, notícias e loja da AD São Romão, a partir do telemóvel.
      </p>

      <form onSubmit={submeter} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="g-email" className="text-[14px] font-semibold text-white/90">
            Email
          </label>
          <input
            id="g-email"
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={erro ? true : undefined}
            className={CAIXA_ESCURA}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="g-palavra" className="text-[14px] font-semibold text-white/90">
            Palavra-passe
          </label>
          <div className="relative">
            <input
              id="g-palavra"
              type={ver ? 'text' : 'password'}
              autoComplete="current-password"
              value={palavraPasse}
              onChange={(e) => setPalavraPasse(e.target.value)}
              aria-invalid={erro ? true : undefined}
              className={`${CAIXA_ESCURA} pr-14`}
            />
            <button
              type="button"
              onClick={() => setVer((v) => !v)}
              aria-label={ver ? 'Esconder a palavra-passe' : 'Mostrar a palavra-passe'}
              aria-pressed={ver}
              className={`absolute right-0.5 top-0.5 grid size-11 place-items-center rounded-md text-navy-900 [--foco:#032d61] ${FOCO}`}
            >
              {ver ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {erro && (
          <p role="alert" className="rounded-lg bg-[#b42318] px-4 py-3 text-[15px] font-semibold leading-snug text-white">
            {erro}
          </p>
        )}

        <Botao type="submit" aEsperar={aEntrar && 'A entrar…'} className="mt-1 w-full">
          Entrar
        </Botao>
      </form>

      <p className="mt-auto text-[14.5px] leading-snug text-white/70">
        Não tens conta? Pede-a à direção do clube. Não há registo por aqui.
      </p>
    </EcraEscuro>
  );
}
