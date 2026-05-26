import api from "./http";

export async function obtenerDashboardAdmin() {
  const response = await api.get("/api/dashboard/admin");

  return response.data.data;
}

export async function obtenerDashboardTecnico() {
  const response = await api.get("/api/dashboard/tecnico");

  return response.data.data;
}
