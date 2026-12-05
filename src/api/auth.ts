import { api, setToken } from './client';

export type Usuario = {
  idUsuario: number;
  correo: string;
  rol: 'ALUMNO' | 'EMPRESA' | 'ASESOR' | 'ADMIN';
  fechaRegistro: string;
  activo: boolean;
};

type LoginResponse = {
  token: string;
  tipo: string;
  expiraEnSegundos: number;
  usuario: Usuario;
};

export async function login(correo: string, password: string): Promise<Usuario> {
  const res = await api<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: { correo, password },
  });
  setToken(res.token);
  return res.usuario;
}

export function logout() {
  setToken(null);
}