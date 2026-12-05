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

export function miPerfil() {
  return api<Alumno>('/api/alumnos/me');
}