import { httpGet } from "./http";

function buildQueryParams(filters = {}) {
  const params = new URLSearchParams();

  if (filters.fechaInicio) {
    params.append("fechaInicio", filters.fechaInicio);
  }

  if (filters.fechaFin) {
    params.append("fechaFin", filters.fechaFin);
  }

  if (filters.corral && filters.corral !== "Todos") {
    params.append("corral", filters.corral);
  }

  if (filters.especie && filters.especie !== "Todas") {
    params.append("especie", filters.especie);
  }

  const queryString = params.toString();

  return queryString ? `?${queryString}` : "";
}

export function obtenerResumenReportes() {
  return httpGet("/api/reportes/resumen");
}

export function obtenerReporteCorrales(filters = {}) {
  const queryParams = buildQueryParams(filters);
  return httpGet(`/api/reportes/corrales${queryParams}`);
}

export function obtenerReporteEclosion(filters = {}) {
  const queryParams = buildQueryParams(filters);
  return httpGet(`/api/reportes/eclosion${queryParams}`);
}

export function obtenerReporteEstadistico(filters = {}) {
  const queryParams = buildQueryParams(filters);
  return httpGet(`/api/reportes/estadistico${queryParams}`);
}

export function obtenerReportePorTipo(reportId, filters = {}) {
  if (reportId === "corrales") {
    return obtenerReporteCorrales(filters);
  }

  if (reportId === "eclosion") {
    return obtenerReporteEclosion(filters);
  }

  if (reportId === "consolidado") {
    return obtenerReporteEstadistico(filters);
  }

  return obtenerReporteCorrales(filters);
}
