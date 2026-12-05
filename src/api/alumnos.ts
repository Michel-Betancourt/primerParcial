import { api } from './client';

export type Alumno = {
  numeroControl: string;
  idUsuario: number;
  correo: string;
  nombreCompleto: string;
  carrera: string;
  semestre: number;
  habilidadesTecnicas: string | null;
  estadoResidencia: 'PENDIENTE' | 'EN_PROCESO' | 'FINALIZADA';
};

export type PerfilEditable = {
  nombreCompleto: string;
  carrera: string;
  semestre: number;
  habilidadesTecnicas: string;
};

export function miPerfil() {
  return api<Alumno>('/api/alumnos/me');
}

export function actualizarPerfil(numeroControl: string, datos: PerfilEditable) {
  return api<Alumno>(`/api/alumnos/${numeroControl}`, {
    method: 'PUT',
    body: datos,
  });
}