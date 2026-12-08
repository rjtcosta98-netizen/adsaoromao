import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Loader2 } from 'lucide-react';
import { Band, Btn, Title } from '../ui/kit';
import { QUOTAGEST_FICHA } from './dados';

/** Passo próprio da ficha (/socios?passo=ficha): só a ficha oficial da QuotaGest, sem moldura */
export const FichaInscricao: React.FC = () => {
  const navigate = useNavigate();
  const [carregada, setCarregada] = useState(false);

  // A mudança de passo não muda o caminho, por isso a subida ao topo é feita aqui
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const voltar = () => navigate({ pathname: '/socios', hash: '#tornar-socio' }, { replace: true });

  return (
    <Band tom="deep">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 md:mb-7">
        <Title as="h1" className="!mb-0">
          Ficha de inscrição
        </Title>
        <Btn variant="outline" size="sm" onClick={voltar}>
          <ArrowLeft size={15} aria-hidden="true" />
          Voltar
        </Btn>
      </div>
      <p className="mb-6 max-w-[62ch] text-white/[0.74]">
        Preenches os teus dados na ficha oficial. A inscrição é processada diretamente pela QuotaGest, a plataforma de
        gestão de sócios do clube.
      </p>

      <div className="relative h-[600px] overflow-hidden rounded-lg bg-white md:h-[800px] lg:h-[900px]">
        {!carregada && (
          <div role="status" className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white text-navy-900">
            <Loader2 size={32} className="animate-spin" aria-hidden="true" />
            <span className="text-sm font-semibold">A carregar a ficha…</span>
          </div>
        )}
        <iframe
          src={QUOTAGEST_FICHA}
          title="Ficha de inscrição de sócio da ADSR"
          onLoad={() => setCarregada(true)}
          className="h-full w-full border-0"
        />
      </div>

      <p className="mt-4 text-sm text-white/[0.74]">
        A ficha não aparece?{' '}
        <a
          href={QUOTAGEST_FICHA}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded font-semibold text-yellow-400 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400"
        >
          Abre-a numa nova janela
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      </p>
    </Band>
  );
};
