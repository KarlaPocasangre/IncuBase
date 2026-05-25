import api from "./http";

export async function obtenerRegistrosTemperatura(params = {}) {
  const response = await api.get("/temperaturas", {
    params,
  });

  return response.data;
}

export async function obtenerResumenTemperaturas() {
  const response = await api.get("/temperaturas/resumen");

  return response.data;
}

export async function obtenerRegistroTemperaturaPorId(idRegistroTemperatura) {
  const response = await api.get(`/temperaturas/${idRegistroTemperatura}`);

  return response.data;
}

export async function crearRegistroTemperatura(payload) {
  const response = await api.post("/temperaturas", payload);

  return response.data;
}

export async function eliminarRegistroTemperatura(idRegistroTemperatura) {
  const response = await api.delete(`/temperaturas/${idRegistroTemperatura}`);

  return response.data;
}
