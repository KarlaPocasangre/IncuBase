const API_URL = "http://localhost:4000/api";

export const getRolesRequest = async () => {
  const response = await fetch(`${API_URL}/catalogos/roles`);

  if (!response.ok) {
    throw new Error("Error al obtener roles");
  }

  const data = await response.json();

  return data.roles || [];
};

export const getEstadosUsuarioRequest = async () => {
  const response = await fetch(`${API_URL}/catalogos/estados-usuario`);

  if (!response.ok) {
    throw new Error("Error al obtener estados de usuario");
  }

  const data = await response.json();

  return data.estadosUsuario || [];
};

export const getTiposCorralRequest = async () => {
  const response = await fetch(`${API_URL}/catalogos/tipos-corral`);

  if (!response.ok) {
    throw new Error("Error al obtener tipos de corral");
  }

  const data = await response.json();

  return data.tiposCorral || [];
};

export const getEstadosCorralRequest = async () => {
  const response = await fetch(`${API_URL}/catalogos/estados-corral`);

  if (!response.ok) {
    throw new Error("Error al obtener estados de corral");
  }

  const data = await response.json();

  return data.estadosCorral || [];
};

export const getEstadosNidoRequest = async () => {
  const response = await fetch(`${API_URL}/catalogos/estados-nido`);

  if (!response.ok) {
    throw new Error("Error al obtener estados de nido");
  }

  const data = await response.json();

  return data.estadosNido || [];
};

export const getEspeciesRequest = async () => {
  const response = await fetch(`${API_URL}/catalogos/especies`);

  if (!response.ok) {
    throw new Error("Error al obtener especies");
  }

  const data = await response.json();

  return data.especies || [];
};

export const getTiposAlertaRequest = async () => {
  const response = await fetch(`${API_URL}/catalogos/tipos-alerta`);

  if (!response.ok) {
    throw new Error("Error al obtener tipos de alerta");
  }

  const data = await response.json();

  return data.tiposAlerta || [];
};

export const getTiposDepredadorRequest = async () => {
  const response = await fetch(`${API_URL}/catalogos/tipos-depredador`);

  if (!response.ok) {
    throw new Error("Error al obtener tipos de depredador");
  }

  const data = await response.json();

  return data.tiposDepredador || [];
};

export const getCondicionesMareaRequest = async () => {
  const response = await fetch(`${API_URL}/catalogos/condiciones-marea`);

  if (!response.ok) {
    throw new Error("Error al obtener condiciones de marea");
  }

  const data = await response.json();

  return data.condicionesMarea || [];
};
