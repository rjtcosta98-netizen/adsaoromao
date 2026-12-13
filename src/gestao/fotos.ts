/**
 * Fotografias reduzidas no telemóvel antes de subirem: a câmara dá 4000 px e
 * vários MB, e o site não mostra mais de 1600 px. Desenhar no canvas e exportar
 * deixa de fora os metadados EXIF, localização GPS incluída.
 *
 * JPEG e não WebP: o Safari do iPhone nem sempre exporta WebP a partir do canvas.
 * Os logótipos dos parceiros saem em PNG, para um logótipo branco manter a transparência.
 */

export const LADO_GRANDE = 1600;
export const LADO_MINI = 640;
const QUALIDADE_GRANDE = 0.8;
const QUALIDADE_MINI = 0.75;

export interface Reduzida {
  blob: Blob;
  largura: number;
  altura: number;
}

export interface FotoPreparada {
  grande: Reduzida;
  /** Só nos álbuns: a grelha da galeria carrega esta */
  mini: Reduzida | null;
}

interface Origem {
  fonte: CanvasImageSource;
  largura: number;
  altura: number;
  libertar: () => void;
}

export const ERRO_FORMATO = 'Esta fotografia não abre no browser. Escolhe outra ou tira-a com a câmara.';

/** Abre o ficheiro já rodado como o telemóvel o mostra (orientação EXIF) */
async function abrir(ficheiro: File): Promise<Origem> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(ficheiro, { imageOrientation: 'from-image' });
      return { fonte: bmp, largura: bmp.width, altura: bmp.height, libertar: () => bmp.close() };
    } catch {
      // Safari antigo não aceita as opções: tenta pelo <img>
    }
  }
  const url = URL.createObjectURL(ficheiro);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error(ERRO_FORMATO);
  }
  return { fonte: img, largura: img.naturalWidth, altura: img.naturalHeight, libertar: () => URL.revokeObjectURL(url) };
}

function desenhar(fonte: CanvasImageSource, largura: number, altura: number, lado: number, transparente: boolean): HTMLCanvasElement {
  const escala = Math.min(1, lado / Math.max(largura, altura));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(largura * escala));
  canvas.height = Math.max(1, Math.round(altura * escala));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('O telemóvel ficou sem memória para preparar a fotografia. Fecha outras apps e repete.');
  // PNG com transparência: o JPEG não a tem, fica branco em vez de preto
  if (!transparente) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(fonte, 0, 0, canvas.width, canvas.height);
  return canvas;
}

const exportar = (canvas: HTMLCanvasElement, qualidade: number, tipo: 'image/jpeg' | 'image/png') =>
  new Promise<Reduzida>((ok, falha) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? ok({ blob, largura: canvas.width, altura: canvas.height })
          : falha(new Error('O telemóvel ficou sem memória para preparar a fotografia. Fecha outras apps e repete.')),
      tipo,
      qualidade,
    ),
  );

// O iOS só liberta a memória do canvas quando o tamanho volta a zero
const largar = (canvas: HTMLCanvasElement) => {
  canvas.width = 0;
  canvas.height = 0;
};

/** Lado maior a 1600 px (e a 640 px para a miniatura), em JPEG (ou PNG transparente) e sem EXIF */
export async function prepararFoto(ficheiro: File, comMini: boolean, transparente = false): Promise<FotoPreparada> {
  const tipo = transparente ? 'image/png' : 'image/jpeg';
  if (ficheiro.type && !ficheiro.type.startsWith('image/')) throw new Error('Este ficheiro não é uma fotografia.');
  const origem = await abrir(ficheiro);
  try {
    const grande = desenhar(origem.fonte, origem.largura, origem.altura, LADO_GRANDE, transparente);
    try {
      const reduzida = await exportar(grande, QUALIDADE_GRANDE, tipo);
      let mini: Reduzida | null = null;
      if (comMini) {
        const pequena = desenhar(grande, grande.width, grande.height, LADO_MINI, transparente);
        try {
          mini = await exportar(pequena, QUALIDADE_MINI, tipo);
        } finally {
          largar(pequena);
        }
      }
      return { grande: reduzida, mini };
    } finally {
      largar(grande);
    }
  } finally {
    origem.libertar();
  }
}
