import { useCallback, useEffect, useState } from 'react';
import { isAuthError, type Session } from '@supabase/supabase-js';
import { gestao } from './cliente';
import { SEM_REDE, souGestor } from './dados';

/**
 * Quem está a usar a gestão. As contas criam-se no Supabase (não há registo);
 * entrar não chega para escrever: a conta tem de estar na tabela gestores.
 */

export type Acesso = 'a-verificar' | 'sim' | 'nao' | { erro: string };

export interface EstadoSessao {
  /** undefined enquanto o Supabase lê a sessão guardada */
  sessao: Session | null | undefined;
  acesso: Acesso;
  verificarDeNovo: () => void;
}

export function useSessao(): EstadoSessao {
  const [sessao, setSessao] = useState<Session | null | undefined>(undefined);
  const [acesso, setAcesso] = useState<Acesso>('a-verificar');
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    // O primeiro aviso (INITIAL_SESSION) traz a sessão guardada, ou null
    const { data } = gestao.auth.onAuthStateChange((_evento, s) => setSessao(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const utilizador = sessao?.user.id;
  useEffect(() => {
    // Ao sair, a próxima conta começa por ser verificada e não herda o acesso desta
    if (!utilizador) {
      setAcesso('a-verificar');
      return;
    }
    let vivo = true;
    setAcesso('a-verificar');
    souGestor().then(
      (sim) => vivo && setAcesso(sim ? 'sim' : 'nao'),
      (e: Error) => vivo && setAcesso({ erro: e.message }),
    );
    return () => {
      vivo = false;
    };
  }, [utilizador, tentativa]);

  const verificarDeNovo = useCallback(() => setTentativa((n) => n + 1), []);
  return { sessao, acesso, verificarDeNovo };
}

/** Devolve a mensagem de erro, ou null se entrou */
export async function entrar(email: string, palavraPasse: string): Promise<string | null> {
  try {
    const { error } = await gestao.auth.signInWithPassword({ email: email.trim(), password: palavraPasse });
    if (!error) return null;
    if (!navigator.onLine || error.name === 'AuthRetryableFetchError') return SEM_REDE;
    switch (isAuthError(error) ? error.code : undefined) {
      case 'invalid_credentials':
        return 'Email ou palavra-passe errados.';
      case 'email_not_confirmed':
        return 'Esta conta ainda não foi confirmada. Pede à direção que a confirme.';
      case 'over_request_rate_limit':
        return 'Demasiadas tentativas seguidas. Espera um minuto e tenta outra vez.';
      case 'user_banned':
        return 'Esta conta foi desativada. Fala com a direção do clube.';
    }
    if (error.status === 429) return 'Demasiadas tentativas seguidas. Espera um minuto e tenta outra vez.';
    return `Não foi possível entrar (erro ${error.status ?? 'desconhecido'}). Tenta outra vez.`;
  } catch {
    return SEM_REDE;
  }
}

/**
 * Sai só deste telemóvel: uma conta partilhada pela direção continua
 * aberta nos telemóveis dos outros. Devolve a mensagem de erro, ou null se saiu.
 */
export async function sair(): Promise<string | null> {
  try {
    // Sem rede, o Supabase não chega a apagar a sessão deste telemóvel e devolve o erro
    const { error } = await gestao.auth.signOut({ scope: 'local' });
    if (!error) return null;
    if (!navigator.onLine || error.name === 'AuthRetryableFetchError') return SEM_REDE;
    return `Não deu para sair (erro ${error.status ?? 'desconhecido'}). Tenta outra vez.`;
  } catch {
    return SEM_REDE;
  }
}
