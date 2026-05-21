import { httpGet, httpPost } from "./http";

export const crearRegistroTemperatura = async (payload) => {
  const response = await httpPost("/api/temperaturas", payload);
  return response.data;
};

export const obtenerUltimaTemperaturaPorSector = async (idSector) => {
  const response = await httpGet(`/api/temperaturas/sector/${idSector}/latest`);
  return response.data;
};