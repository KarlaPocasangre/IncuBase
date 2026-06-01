import api from "./http";

export async function obtenerRegistrosTemperatura(params = {}) {
  const response = await api.get("/api/temperaturas", {
    params,
  });

  return response.data;
}

export async function obtenerResumenTemperaturas() {
  const response = await api.get("/api/temperaturas/resumen");

  return response.data;
}

export async function obtenerRegistroTemperaturaPorId(idRegistroTemperatura) {
  const response = await api.get(`/api/temperaturas/${idRegistroTemperatura}`);

  return response.data;
}

export async function crearRegistroTemperatura(payload) {
  const response = await api.post("/api/temperaturas", payload);

  return response.data;
}

export async function actualizarRegistroTemperatura(
  idRegistroTemperatura,
  payload,
) {
  const response = await api.put(
    `/api/temperaturas/${idRegistroTemperatura}`,
    payload,
  );

  return response.data;
}

export async function actualizarGrupoRegistrosTemperatura(payload) {
  const response = await api.put("/api/temperaturas/grupo", payload);

  return response.data;
}

export async function eliminarRegistroTemperatura(idRegistroTemperatura) {
  const response = await api.delete(
    `/api/temperaturas/${idRegistroTemperatura}`,
  );

  return response.data;
}

export async function obtenerUltimaTemperaturaPorCorral(idCorral) {
  const response = await api.get(`/api/temperaturas/corral/${idCorral}/latest`);
  return response.data;
}
