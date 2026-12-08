import React, { useState } from 'react';
import { ArrowUp, Mail, MessageCircle, Minus, Plus } from 'lucide-react';
import { Product } from '../../types';
import { Band, Btn, Chip, Tag } from '../ui/kit';
import { ehUnico, linkEmail, linkWhatsApp, mensagem, precoDe } from './pecas';

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900';
const MAX_QTD = 99;
// O anel amarelo do kit não se vê sobre fundo claro
const FOCO_CLARO = 'focus-visible:!outline-navy-900';

/** Ficha da peça: tamanho e quantidade, e o pedido segue já escrito pelo WhatsApp ou por email */
export const Ficha: React.FC<{ peca: Product; onVoltar: () => void }> = ({ peca, onVoltar }) => {
  const sizes = peca.sizes ?? [];
  const [tamanho, setTamanho] = useState(sizes.length === 1 ? sizes[0] : '');
  const [quantidade, setQuantidade] = useState(1);
  const [aviso, setAviso] = useState(false);
  // As peças da gestão podem ter várias fotografias; as das constantes têm uma
  const fotos = peca.images?.length ? peca.images : [peca.imageUrl];
  const [foto, setFoto] = useState(0);
  const esgotada = !!peca.soldOut;

  const falta = sizes.length > 1 && !tamanho;
  const texto = mensagem(peca, tamanho, quantidade);
  const preco = precoDe(peca);

  const pedirTamanho = () => {
    setAviso(true);
    document.querySelector<HTMLButtonElement>('#ficha-tamanhos button')?.focus();
  };

  return (
    <Band tom="white" id="ficha">
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:gap-11">
        <div className="flex flex-col gap-3">
          <div className="relative aspect-square overflow-hidden rounded-[10px] bg-[#eef1f5]">
            <img
              src={fotos[foto] ?? peca.imageUrl}
              alt={fotos.length > 1 ? `${peca.name}, fotografia ${foto + 1} de ${fotos.length}` : peca.name}
              loading="lazy"
              className="absolute inset-[8%] h-[84%] w-[84%] object-contain mix-blend-multiply"
            />
            {esgotada ? (
              <Tag variant="navy" className="absolute left-4 top-4">Esgotado</Tag>
            ) : (
              peca.isNew && <Tag className="absolute left-4 top-4">Novo</Tag>
            )}
          </div>
          {fotos.length > 1 && (
            <div role="group" aria-label="Fotografias da peça" className="flex flex-wrap gap-2">
              {fotos.map((url, i) => (
                <button
                  key={url}
                  type="button"
                  aria-label={`Ver fotografia ${i + 1}`}
                  aria-pressed={foto === i}
                  onClick={() => setFoto(i)}
                  className={`relative h-16 w-16 overflow-hidden rounded-md bg-[#eef1f5] ${
                    foto === i ? 'shadow-[inset_0_0_0_2px_#032d61]' : 'shadow-[inset_0_0_0_1px_#cfd8e6]'
                  } ${FOCO}`}
                >
                  <img src={url} alt="" loading="lazy" className="absolute inset-[8%] h-[84%] w-[84%] object-contain mix-blend-multiply" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-[18px]">
          <h2
            id="ficha-titulo"
            tabIndex={-1}
            className="font-display text-[clamp(32px,3.4vw,46px)] font-bold uppercase leading-none text-navy-900 outline-none"
          >
            {peca.name}
          </h2>
          <p className="text-[28px] font-bold leading-none tabular-nums text-navy-900">{preco ?? 'Sob consulta'}</p>

          {esgotada && (
            <div className="flex flex-col gap-2.5">
              <p className="text-sm font-semibold text-navy-900">Esgotada de momento.</p>
              <Btn
                variant="navy"
                className={`self-start ${FOCO_CLARO}`}
                href={linkWhatsApp(`Olá! Quero saber quando volta a haver na loja da ADSR: ${peca.name}`)}
              >
                <MessageCircle size={17} aria-hidden="true" />
                Perguntar quando volta
              </Btn>
            </div>
          )}

          {!esgotada && sizes.length > 1 && (
            <div className="flex flex-col gap-2">
              <span id="ficha-tamanho" className="text-sm font-bold text-navy-900">Tamanho</span>
              <div id="ficha-tamanhos" role="group" aria-labelledby="ficha-tamanho" className="flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <Chip
                    key={s}
                    on={tamanho === s}
                    onClick={() => {
                      setTamanho(s);
                      setAviso(false);
                    }}
                    className={`min-w-12 justify-center ${FOCO_CLARO}`}
                  >
                    {s}
                  </Chip>
                ))}
              </div>
              {aviso && falta && (
                <p role="alert" className="text-sm font-semibold text-[#b42318]">Escolhe um tamanho antes de encomendar.</p>
              )}
            </div>
          )}
          {!esgotada && sizes.length === 1 && (
            <p className="text-sm">
              <b className="text-navy-900">Tamanho:</b> {ehUnico(sizes[0]) ? 'único' : sizes[0]}
            </p>
          )}

          {!esgotada && (
            <>
              <div className="flex items-center gap-3">
                <span id="ficha-quantidade" className="text-sm font-bold text-navy-900">Quantidade</span>
                <div
                  role="group"
                  aria-labelledby="ficha-quantidade"
                  className="inline-flex items-center rounded-md text-navy-900 shadow-[inset_0_0_0_1px_#cfd8e6]"
                >
                  <button
                    type="button"
                    aria-label="Menos uma unidade"
                    disabled={quantidade <= 1}
                    onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
                    className={`grid h-10 w-10 place-items-center rounded-md transition-colors hover:bg-navy-900/5 disabled:cursor-not-allowed disabled:opacity-40 ${FOCO}`}
                  >
                    <Minus size={16} aria-hidden="true" />
                  </button>
                  <output aria-live="polite" className="w-9 text-center font-bold tabular-nums">{quantidade}</output>
                  <button
                    type="button"
                    aria-label="Mais uma unidade"
                    disabled={quantidade >= MAX_QTD}
                    onClick={() => setQuantidade((q) => Math.min(MAX_QTD, q + 1))}
                    className={`grid h-10 w-10 place-items-center rounded-md transition-colors hover:bg-navy-900/5 disabled:cursor-not-allowed disabled:opacity-40 ${FOCO}`}
                  >
                    <Plus size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                <Btn variant="navy" className={FOCO_CLARO} {...(falta ? { onClick: pedirTamanho } : { href: linkWhatsApp(texto) })}>
                  <MessageCircle size={17} aria-hidden="true" />
                  Encomendar pelo WhatsApp
                </Btn>
                <Btn variant="outline" tone="light" className={FOCO_CLARO} {...(falta ? { onClick: pedirTamanho } : { href: linkEmail(peca, texto) })}>
                  <Mail size={17} aria-hidden="true" />
                  Pedir por email
                </Btn>
              </div>

              <p className="max-w-[52ch] text-sm text-mut">
                O WhatsApp abre com a mensagem pronta: peça, tamanho e quantidade. O clube responde para confirmar o pedido e o
                pagamento.
              </p>
            </>
          )}

          <button
            type="button"
            onClick={onVoltar}
            className={`inline-flex items-center gap-1.5 self-start rounded text-[13px] font-semibold text-navy-900 underline-offset-2 hover:underline ${FOCO}`}
          >
            <ArrowUp size={15} aria-hidden="true" />
            Ver outras peças
          </button>
        </div>
      </div>
    </Band>
  );
};
