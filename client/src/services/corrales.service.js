import { httpGet, httpPost, httpPut, httpPatch } from "./http";

export const obtenerCorrales = async (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.search) {
    params.append("search", filters.search);
  }

  if (filters.idTipoCorral) {
    params.append("idTipoCorral", filters.idTipoCorral);
  }

  if (filters.idEstadoCorral) {
    params.append("idEstadoCorral", filters.idEstadoCorral);
  }

  if (filters.fechaInicio) {
    params.append("fechaInicio", filters.fechaInicio);
  }

  if (filters.fechaFin) {
    params.append("fechaFin", filters.fechaFin);
  }

  const queryString = params.toString();

  const response = await httpGet(
    `/api/corrales${queryString ? `?${queryString}` : ""}`,
  );

  return response.data;
};

export const obtenerCorralPorId = async (idCorral) => {
  const response = await httpGet(`/api/corrales/${idCorral}`);
  return response.data;
};

export const obtenerSectoresPorCorral = async (idCorral) => {
  const response = await httpGet(`/api/corrales/${idCorral}/sectores`);
  return response.data;
};

export const crearCorral = async (data) => {
  const response = await httpPost("/api/corrales", data);
  return response.data;
};

export const actualizarCorral = async (idCorral, data) => {
  const response = await httpPut(`/api/corrales/${idCorral}`, data);
  return response.data;
};

export const cerrarCorral = async (idCorral) => {
  const response = await httpPatch(`/api/corrales/${idCorral}/cerrar`);
  return response.data;
};
