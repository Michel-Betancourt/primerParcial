import { api } from './client';

export type Proyecto = {
  idProyecto: number;
  idEmpresa: number;
  razonSocialEmpresa: string;
  titulo: string;
  descripcion: string | null;
  objetivo: string | null;
  tecnologiasRequeridas: string | null;
  cupoAlumnos: number;
  alumnosAceptados: number;
  estado: 'DISPONIBLE' | 'ASIGNADO' | 'CERRADO';
  fechaPublicacion: string;
};

type Pagina<T> = { content: T[] };

export async function listarProyectosDisponibles(): Promise<Proyecto[]> {
  const res = await api<Pagina<Proyecto>>(
    '/api/proyectos?estado=DISPONIBLE&page=0&size=50',
  );
  return res.content;
}

export function tecnologias(p: Proyecto): string[] {
  return (p.tecnologiasRequeridas ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter((t) => t !== '');
}

export function lugaresDisponibles(p: Proyecto): number {
  return Math.max(p.cupoAlumnos - p.alumnosAceptados, 0);
}