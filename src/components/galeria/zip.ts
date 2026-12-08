/**
 * Zip mínimo, sem compressão (as fotos JPEG já vêm comprimidas): junta
 * os ficheiros num só para o botão «Descarregar» do álbum, sem trazer
 * mais uma dependência para o site.
 */

export interface Ficheiro {
  nome: string;
  dados: Uint8Array;
}

const TABELA = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(dados: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < dados.length; i++) c = TABELA[(c ^ dados[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Data e hora no formato MS-DOS que o zip guarda */
function dataDos(d: Date): [number, number] {
  const hora = (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2);
  const dia = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  return [hora, dia];
}

export function criarZip(ficheiros: Ficheiro[]): Blob {
  const codificador = new TextEncoder();
  const [hora, dia] = dataDos(new Date());
  const partes: BlobPart[] = [];
  const central: Uint8Array[] = [];
  let posicao = 0;

  for (const f of ficheiros) {
    const nome = codificador.encode(f.nome);
    const crc = crc32(f.dados);
    const tamanho = f.dados.length;

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // nomes em UTF-8
    local.setUint16(8, 0, true); // sem compressão
    local.setUint16(10, hora, true);
    local.setUint16(12, dia, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, tamanho, true);
    local.setUint32(22, tamanho, true);
    local.setUint16(26, nome.length, true);
    local.setUint16(28, 0, true);
    partes.push(local.buffer, nome, f.dados);

    const entrada = new DataView(new ArrayBuffer(46));
    entrada.setUint32(0, 0x02014b50, true);
    entrada.setUint16(4, 20, true);
    entrada.setUint16(6, 20, true);
    entrada.setUint16(8, 0x0800, true);
    entrada.setUint16(10, 0, true);
    entrada.setUint16(12, hora, true);
    entrada.setUint16(14, dia, true);
    entrada.setUint32(16, crc, true);
    entrada.setUint32(20, tamanho, true);
    entrada.setUint32(24, tamanho, true);
    entrada.setUint16(28, nome.length, true);
    entrada.setUint32(42, posicao, true);
    central.push(new Uint8Array(entrada.buffer), nome);

    posicao += 30 + nome.length + tamanho;
  }

  const tamanhoCentral = central.reduce((s, p) => s + p.length, 0);
  const fim = new DataView(new ArrayBuffer(22));
  fim.setUint32(0, 0x06054b50, true);
  fim.setUint16(8, ficheiros.length, true);
  fim.setUint16(10, ficheiros.length, true);
  fim.setUint32(12, tamanhoCentral, true);
  fim.setUint32(16, posicao, true);

  return new Blob([...partes, ...central, fim.buffer], { type: 'application/zip' });
}
