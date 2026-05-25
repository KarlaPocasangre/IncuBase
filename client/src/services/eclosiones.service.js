import api from "./http";

export async function obtenerEclosiones(params = {}) {
  const response = await api.get("/eclosiones", {
    params,
  });

  return response.data;
}

export async function obtenerResumenEclosiones() {
  const response = await api.get("/eclosiones/resumen");

  return response.data;
}

export async function obtenerEclosionPorId(idEclosion) {
  const response = await api.get(`/eclosiones/${idEclosion}`);

  return response.data;
}

export async function crearEclosion(payload) {
  const response = await api.post("/eclosiones", payload);

  return response.data;
}

export async function actualizarEclosion(idEclosion, payload) {
  const response = await api.put(`/eclosiones/${idEclosion}`, payload);

  return response.data;
}

export async function eliminarEclosion(idEclosion) {
  const response = await api.delete(`/eclosiones/${idEclosion}`);

  return response.data;
}
