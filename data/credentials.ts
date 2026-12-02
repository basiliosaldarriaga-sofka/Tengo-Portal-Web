export const invalidUser = { usuario: 'qwer', contrasena: 'qwer1234' };

function requerida(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) {
    throw new Error(`Falta la variable de entorno ${nombre}. Revisa tu archivo .env`);
  }
  return valor;
}

export function credencialesValidas() {
  return {
    usuario: requerida('PORTAL_USER'),
    contrasena: requerida('PORTAL_PASSWORD'),
  };
}