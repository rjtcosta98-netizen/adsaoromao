import React from 'react';
import { Abertura } from '@/components/cup/Abertura';
import { Torneio } from '@/components/cup/Torneio';
import { Edicao } from '@/components/cup/Edicao';
import { Clubes } from '@/components/cup/Clubes';
import { Patrocinadores } from '@/components/cup/Patrocinadores';
import { Fecho } from '@/components/cup/Fecho';

export const AdsRCupPage: React.FC = () => (
  <>
    <Abertura />
    <Torneio />
    <Edicao />
    <Clubes />
    <Patrocinadores />
    <Fecho />
  </>
);
