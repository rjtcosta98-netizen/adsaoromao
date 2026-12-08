import React from 'react';
import { Abertura } from './patrocinadores/Abertura';
import { JaConfiam } from './patrocinadores/JaConfiam';
import { Alcance } from './patrocinadores/Alcance';
import { OndeAparece } from './patrocinadores/OndeAparece';
import { TodosParceiros } from './patrocinadores/TodosParceiros';
import { PedidoProposta } from './patrocinadores/PedidoProposta';

export const SponsorsPage: React.FC = () => {
  return (
    <>
      <Abertura />
      <JaConfiam />
      <Alcance />
      <OndeAparece />
      <TodosParceiros />
      <PedidoProposta />
    </>
  );
};
