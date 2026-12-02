export interface CredencialesUsuario {
  usuario: string;
  contrasena: string;
}

export const invalidUser: CredencialesUsuario = {
  usuario: 'qwer',
  contrasena: 'qwer1234',
};

export function obtenerCredencialesAgente(): CredencialesUsuario | null {
  const usuario = process.env.TENGO_AGENTE_USER?.trim();
  const contrasena = process.env.TENGO_AGENTE_PASSWORD?.trim();

  if (!usuario || !contrasena) {
    return null;
  }

  return { usuario, contrasena };
}
