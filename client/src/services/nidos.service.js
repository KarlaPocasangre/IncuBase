import http from "./http";

export const obtenerNidos = async () => {
  const response = await http.get("api/nidos");
  return response.data;
};

export const obtenerNidosPorCorral = async (idCorral) => {
  const response = await http.get(`api/nidos/corral/${idCorral}`);
  return response.data;
};

export const buscarNidoPorCodigo = async (codigo) => {
  const response = await http.get("api/nidos/buscar", {
    params: {
      codigo,
    },
  });

  return response.data;
};

export const crearNidoRequest = async (data) => {
  const response = await http.post("api/nidos", data);
  return response.data;
};

export const actualizarNidoRequest = async (idNido, data) => {
  const response = await http.patch(`api/nidos/${idNido}`, data);
  return response.data;
};

export const anularNidoRequest = async (idNido) => {
  const response = await http.patch(`api/nidos/${idNido}/anular`);
  return response.data;
};

/*
  Se mantiene solo por compatibilidad temporal.
  En el frontend ya no deberíamos usar eliminación real de nidos,
  porque forman parte del historial del sistema.
*/
export const eliminarNidoRequest = async (idNido) => {
  const response = await http.delete(`api/nidos/${idNido}`);
  return response.data;
};
