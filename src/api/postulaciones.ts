import { api } from './client';

export type Postulacion = {
  idPostulacion: number;
  idProyecto: number;
  tituloProyecto: string;
  razonSocialEmpresa: string;
  fechaSolicitud: string;
  estado: 'EN_REVISION' | 'ACEPTADO' | 'RECHAZADO';
  comentariosEmpresa: string | null;
};

export function postular(idProyecto: number) {
  return api<Postulacion>('/api/postulaciones', {
    method: 'POST',
    body: { idProyecto },
  });
}

export function misPostulaciones() {
  return api<Postulacion[]>('/api/postulaciones/mis-postulaciones');
}