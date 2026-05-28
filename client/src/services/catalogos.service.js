const API_URL = "http://localhost:4000/api";

const fetchWithCredentials = async (url, defaultMessage) => {
  const response = await fetch(url, {
    credentials: "include",
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.message || data?.mensaje || defaultMessage);
  }

  return response.json();
};

export const getRolesRequest = async () => {
  const data = await fetchWithCredentials(
    `${API_URL}/catalogos/roles`,
    "Error al obtener roles",
  );

  return data.roles || [];
};

export const getEstadosUsuarioRequest = async () => {
  const data = await fetchWithCredentials(
    `${API_URL}/catalogos/estados-usuario`,
    "Error al obtener estados de usuario",
  );

  return data.estadosUsuario || [];
};

export const getTiposCorralRequest = async () => {
  const data = await fetchWithCredentials(
    `${API_URL}/catalogos/tipos-corral`,
    "Error al obtener tipos de corral",
  );

  return data.tiposCorral || [];
};

export const getEstadosCorralRequest = async () => {
  const data = await fetchWithCredentials(
    `${API_URL}/catalogos/estados-corral`,
    "Error al obtener estados de corral",
  );

  return data.estadosCorral || [];
};

export const getEstadosNidoRequest = async () => {
  const data = await fetchWithCredentials(
    `${API_URL}/catalogos/estados-nido`,
    "Error al obtener estados de nido",
  );

  return data.estadosNido || [];
};

export const getEspeciesRequest = async () => {
  const data = await fetchWithCredentials(
    `${API_URL}/catalogos/especies`,
    "Error al obtener especies",
  );

  return data.especies || [];
};

export const getTiposAlertaRequest = async () => {
  const data = await fetchWithCredentials(
    `${API_URL}/catalogos/tipos-alerta`,
    "Error al obtener tipos de alerta",
  );

  return data.tiposAlerta || [];
};

export const getTiposDepredadorRequest = async () => {
  const data = await fetchWithCredentials(
    `${API_URL}/catalogos/tipos-depredador`,
    "Error al obtener tipos de depredador",
  );

  return data.tiposDepredador || [];
};

export const getCondicionesMareaRequest = async () => {
  const data = await fetchWithCredentials(
    `${API_URL}/catalogos/condiciones-marea`,
    "Error al obtener condiciones de marea",
  );

  return data.condicionesMarea || [];
};
