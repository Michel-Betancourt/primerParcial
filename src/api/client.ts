import { API_URL } from '../config';

let token: string | null = null;
export const setToken = (t: string | null) => {
  token = t;
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type Opciones = { method?: string; body?: unknown };

export async function api<T>(path: string, opciones: Opciones = {}): Promise<T> {
  const controller = new AbortController();
  // El plan gratuito de Render puede tardar ~1 minuto en despertar
  const temporizador = setTimeout(() => controller.abort(), 90000);

  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: opciones.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: opciones.body ? JSON.stringify(opciones.body) : undefined,
      signal: controller.signal,
    });

    const texto = await res.text();
    let datos: any = null;
    try {
      datos = texto ? JSON.parse(texto) : null;
    } catch {
      datos = null;
    }

    if (!res.ok) {
      throw new ApiError(res.status, datos?.message ?? `Error ${res.status}`);
    }
    return datos as T;
  } finally {
    clearTimeout(temporizador);
  }
}