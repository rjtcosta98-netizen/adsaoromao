import React from 'react';
import { TopoContactos } from './contactos/TopoContactos';
import { Assuntos } from './contactos/Assuntos';
import { SedeSocial } from './contactos/SedeSocial';
import { Formulario } from './contactos/Formulario';

export const ContactsPage: React.FC = () => {
  return (
    <>
      <TopoContactos />
      <Assuntos />
      <SedeSocial />
      <Formulario />
    </>
  );
};
