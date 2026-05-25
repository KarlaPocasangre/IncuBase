import api from "./http";

export async function obtenerExhumaciones(params = {}) {
  const response = await api.get("/exhumaciones", {
    params,
  });

  return response.data;
}

export async function obtenerResumenExhumaciones() {
  const response = await api.get("/exhumaciones/resumen");

  return response.data;
}

export async function obtenerExhumacionPorId(idExhumacion) {
  const response = await api.get(`/exhumaciones/${idExhumacion}`);

  return response.data;
}

export async function crearExhumacion(payload) {
  const response = await api.post("/exhumaciones", payload);

  return response.data;
}

export async function actualizarExhumacion(idExhumacion, payload) {
  const response = await api.put(`/exhumaciones/${idExhumacion}`, payload);

  return response.data;
}

export async function eliminarExhumacion(idExhumacion) {
  const response = await api.delete(`/exhumaciones/${idExhumacion}`);

  return response.data;
}
