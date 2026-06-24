import api from "./http";

function getDashboardResponse(response) {
  return (
    response?.data?.dashboard ||
    response?.data?.data?.dashboard ||
    response?.data?.data ||
    response?.data ||
    null
  );
}

export async function obtenerDashboardAdmin() {
  const response = await api.get("/api/dashboard/admin");

  return getDashboardResponse(response);
}

export async function obtenerDashboardTecnico() {
  const response = await api.get("/api/dashboard/tecnico");

  return getDashboardResponse(response);
}
