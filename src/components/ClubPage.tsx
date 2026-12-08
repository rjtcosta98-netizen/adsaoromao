import React from 'react';
import { Abertura } from './clube/Abertura';
import { Capitulos } from './clube/Capitulos';
import { Historia } from './clube/Historia';
import { MemoriaViva } from './clube/MemoriaViva';
import { Sede } from './clube/Sede';
import { Estadio } from './clube/Estadio';
import { OrgaosSociais } from './clube/OrgaosSociais';

export const ClubPage: React.FC = () => {
  return (
    <>
      <Abertura />
      <Capitulos />
      <Historia />
      <MemoriaViva />
      <Sede />
      <Estadio />
      <OrgaosSociais />
    </>
  );
};
