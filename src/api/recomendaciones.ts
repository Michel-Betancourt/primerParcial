import { api } from './client';
import { Proyecto } from './proyectos';

export type ProyectoRecomendado = {
  proyecto: Proyecto;
  afinidad: number;
  habilidadesCoincidentes: string[];
  habilidadesFaltantes: string[];
};

export type Recomendaciones = {
  habilidadesReconocidas: string[];
  habilidadesNoReconocidas: string[];
  proyectos: ProyectoRecomendado[];
};

export function recomendarProyectos(limite = 10) {
  return api<Recomendaciones>(`/api/recomendaciones/proyectos?limite=${limite}`);
}