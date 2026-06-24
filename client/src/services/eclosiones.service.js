import { httpGet, httpPost, httpPut, httpPatch, httpDelete } from "./http";

export async function obtenerEclosiones(params = {}) {
  const query = new URLSearchParams(params).toString();
  const endpoint = query ? `/api/eclosiones?${query}` : "/api/eclosiones";

  const response = await httpGet(endpoint);
  return response.data;
}

export async function obtenerResumenEclosiones() {
  const response = await httpGet("/api/eclosiones/resumen");
  return response.data;
}

export async function obtenerEclosionPorId(idEclosion) {
  const response = await httpGet(`/api/eclosiones/${idEclosion}`);
  return response.data;
}

export async function crearEclosion(payload) {
  const response = await httpPost("/api/eclosiones", payload);
  return response.data;
}

export async function actualizarEclosion(idEclosion, payload) {
  const response = await httpPatch(`/api/eclosiones/${idEclosion}`, payload);
  return response.data;
}

/*
  Se mantiene solo por compatibilidad temporal.
  En el frontend no debería usarse, porque los nacimientos
  forman parte del historial del sistema.
*/
export async function eliminarEclosion(idEclosion) {
  const response = await httpDelete(`/api/eclosiones/${idEclosion}`);
  return response.data;
}

export const obtenerNidos = async () => {
  const response = await httpGet("/api/nidos");
  return response.data;
};
