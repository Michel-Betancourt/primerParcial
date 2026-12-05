import { API_URL } from '../config';
import { api, ApiError, getToken } from './client';

export type TipoDocumento = 'ANTEPROYECTO' | 'REPORTE_BIMESTRAL' | 'REPORTE_FINAL';

export type Documento = {
  idDocumento: number;
  idPostulacion: number;
  tipoDocumento: TipoDocumento;
  nombreArchivo: string;
  urlDescarga: string;
  fechaSubida: string;
  estadoAprobacion: boolean;
};

export type ArchivoPdf = { uri: string; name: string; type: string };

export function documentosDePostulacion(idPostulacion: number) {
  return api<Documento[]>(`/api/postulaciones/${idPostulacion}/documentos`);
}

export async function subirDocumento(
  idPostulacion: number,
  tipo: TipoDocumento,
  archivo: ArchivoPdf,
): Promise<Documento> {
  const form = new FormData();
  form.append('archivo', { uri: archivo.uri, name: archivo.name, type: archivo.type } as any);

  const controller = new AbortController();
  const temporizador = setTimeout(() => controller.abort(), 90000);
  try {
    // Sin Content-Type: React Native lo agrega con el boundary correcto
    const res = await fetch(
      `${API_URL}/api/documentos?idPostulacion=${idPostulacion}&tipoDocumento=${tipo}`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
        body: form,
        signal: controller.signal,
      },
    );
    const texto = await res.text();
    let datos: any = null;
    try {
      datos = texto ? JSON.parse(texto) : null;
    } catch {
      datos = null;
    }
    if (!res.ok) {
      throw new ApiError(res.status, datos?.mensaje ?? datos?.message ?? `Error ${res.status}`);
    }
    return datos as Documento;
  } finally {
    clearTimeout(temporizador);
  }
}