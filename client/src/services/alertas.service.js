import api from "./http";

export async function obtenerAlertas(params = {}) {
  const response = await api.get("/alertas", {
    params,
  });

  return response.data;
}

export async function obtenerResumenAlertas() {
  const response = await api.get("/alertas/resumen");

  return response.data;
}

export async function obtenerAlertaPorId(idAlerta) {
  const response = await api.get(`/alertas/${idAlerta}`);

  return response.data;
}

export async function crearAlerta(payload) {
  const response = await api.post("/alertas", payload);

  return response.data;
}

export async function actualizarEstadoAlerta(idAlerta, estado) {
  const response = await api.patch(`/alertas/${idAlerta}/estado`, {
    estado,
  });

  return response.data;
}

export async function resolverAlerta(idAlerta, payload = {}) {
  const response = await api.patch(`/alertas/${idAlerta}/resolver`, payload);

  return response.data;
}

export async function eliminarAlerta(idAlerta) {
  const response = await api.delete(`/alertas/${idAlerta}`);

  return response.data;
}
