import { httpGet, httpPost, httpPut, httpDelete } from "./http";

function unwrapResponse(response) {
  return response?.data || response;
}

function buildQueryParams(params = {}) {
  const queryParams = new URLSearchParams();

  if (params.search || params.busqueda) {
    queryParams.append("busqueda", params.search || params.busqueda);
  }

  if (params.fechaInicio) {
    queryParams.append("fechaInicio", params.fechaInicio);
  }

  if (params.fechaFin) {
    queryParams.append("fechaFin", params.fechaFin);
  }

  if (params.depredacion && params.depredacion !== "Todos") {
    queryParams.append("depredacion", params.depredacion);
  }

  if (params.responsable && params.responsable !== "Todos") {
    queryParams.append("responsable", params.responsable);
  }

  const query = queryParams.toString();

  return query ? `?${query}` : "";
}

export async function obtenerExhumaciones(params = {}) {
  const query = buildQueryParams(params);
  const response = await httpGet(`/api/exhumaciones${query}`);

  return unwrapResponse(response);
}

export async function obtenerResumenExhumaciones() {
  const response = await httpGet("/api/exhumaciones/resumen");

  return unwrapResponse(response);
}

export async function obtenerExhumacionPorId(idExhumacion) {
  const response = await httpGet(`/api/exhumaciones/${idExhumacion}`);

  return unwrapResponse(response);
}

export async function crearExhumacion(payload) {
  const response = await httpPost("/api/exhumaciones", payload);

  return unwrapResponse(response);
}

export async function actualizarExhumacion(idExhumacion, payload) {
  const response = await httpPut(`/api/exhumaciones/${idExhumacion}`, payload);

  return unwrapResponse(response);
}

/*
  Se mantiene solo por compatibilidad temporal.
  En el frontend ya no debería usarse, porque las exhumaciones
  forman parte del historial del sistema.
*/
export async function eliminarExhumacion(idExhumacion) {
  const response = await httpDelete(`/api/exhumaciones/${idExhumacion}`);

  return unwrapResponse(response);
}
