import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Abertura } from './socios/Abertura';
import { Beneficios } from './socios/Beneficios';
import { DestinoQuota } from './socios/DestinoQuota';
import { ComoAderir } from './socios/ComoAderir';
import { AreaSocio } from './socios/AreaSocio';
import { FichaInscricao } from './socios/FichaInscricao';

export const MembershipPage: React.FC = () => {
  const [params] = useSearchParams();

  // A ficha de inscrição é um passo à parte: /socios?passo=ficha
  if (params.get('passo') === 'ficha') return <FichaInscricao />;

  return (
    <>
      <Abertura />
      <Beneficios />
      <DestinoQuota />
      <ComoAderir />
      <AreaSocio />
    </>
  );
};
