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

export function obtenerCredencialesPortal(): CredencialesUsuario | null {
  const usuario = process.env.PORTAL_USER?.trim();
  const contrasena = process.env.PORTAL_PASSWORD?.trim();
  return usuario && contrasena ? { usuario, contrasena } : null;
}

export function credencialesValidas(): CredencialesUsuario {
  const credenciales = obtenerCredencialesPortal();
  if (!credenciales) {
    throw new Error('Define PORTAL_USER y PORTAL_PASSWORD para ejecutar el setup de autenticación.');
  }
  return credenciales;
}
