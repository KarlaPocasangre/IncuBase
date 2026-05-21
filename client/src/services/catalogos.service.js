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

export const getEspeciesRequest = async () => {
  const response = await fetch(`${API_URL}/catalogos/especies`);

  if (!response.ok) {
    throw new Error("Error al obtener especies");
  }

  const data = await response.json();

  return data.especies || [];
};

export const getTiposCorralRequest = async () => {
  const response = await fetch(`${API_URL}/catalogos/tipos-corral`);

  if (!response.ok) {
    throw new Error("Error al obtener tipos de corral");
  }

  const data = await response.json();

  return data.tiposCorral || [];
};
