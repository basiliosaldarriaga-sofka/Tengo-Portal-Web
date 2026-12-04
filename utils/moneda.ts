export function aCentavos(texto: string): number {
  const limpio = texto.replace(/[^\d.]/g, '');
  return Math.round(parseFloat(limpio) * 100);
}