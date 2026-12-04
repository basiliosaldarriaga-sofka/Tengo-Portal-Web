import { expect, type Page } from '@playwright/test';

function observarImpresion(titulo: string): void {
  const ventana = window as typeof window & { registrarTextoImpreso: (texto: string) => Promise<void> };
  ventana.print = () => {
    if (!document.body) return;

    const leerTexto = (elemento: HTMLElement): string => elemento.innerText || elemento.textContent || '';
    const candidatos = [document.body, ...document.body.querySelectorAll<HTMLElement>('main, article, section, div, table')]
      .reverse().filter((elemento) => {
        const texto = leerTexto(elemento);
        return texto.includes(titulo) && /N[°º]\s*Recibo/i.test(texto);
      });
    const recibo = candidatos.find((elemento) => /\bTotal\b/i.test(leerTexto(elemento))) ?? candidatos[0];
    if (recibo) void ventana.registrarTextoImpreso(leerTexto(recibo));
  };
}

export async function prepararCapturaImpresion(page: Page, titulo: string): Promise<() => Promise<string>> {
  let texto = '';
  await page.exposeFunction('registrarTextoImpreso', (contenido: string) => { texto ||= contenido; });
  await page.addInitScript(observarImpresion, titulo);
  await page.evaluate(observarImpresion, titulo);

  return async () => {
    await expect.poll(() => texto.length > 0, {
      message: 'No se detectó el recibo de impresión. Verifica el resultado de la operación antes de repetirla.',
    }).toBe(true);
    return texto;
  };
}
