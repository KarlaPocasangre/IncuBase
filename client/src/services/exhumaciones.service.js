import { httpGet, httpPost, httpPut, httpDelete } from "./http";

export async function obtenerExhumaciones(params = {}) {
  const query = new URLSearchParams(params).toString();
  const endpoint = query ? `/api/exhumaciones?${query}` : "/api/exhumaciones";

  const response = await httpGet(endpoint);
  return response.data;
}

export async function obtenerResumenExhumaciones() {
  const response = await httpGet("/api/exhumaciones/resumen");
  return response.data;
}

export async function obtenerExhumacionPorId(idExhumacion) {
  const response = await httpGet(`/api/exhumaciones/${idExhumacion}`);
  return response.data;
}

export async function crearExhumacion(payload) {
  const response = await httpPost("/api/exhumaciones", payload);
  return response.data;
}

export async function actualizarExhumacion(idExhumacion, payload) {
  const response = await httpPut(`/api/exhumaciones/${idExhumacion}`, payload);
  return response.data;
}

export async function eliminarExhumacion(idExhumacion) {
  const response = await httpDelete(`/api/exhumaciones/${idExhumacion}`);
  return response.data;
}