import React from 'react';
import { Abertura } from './inscricoes/Abertura';
import { Passos } from './inscricoes/Passos';
import { Porque } from './inscricoes/Porque';
import { Duvidas, Escaloes } from './inscricoes/Escaloes';

/** Inscrições: o caminho em três passos (escalão, ficha online, secretaria) e os argumentos do clube */
export const RegistrationPage: React.FC = () => (
  <div className="bg-bone">
    <Abertura />
    <Passos />
    <Porque />
    <Escaloes />
    <Duvidas />
  </div>
);
