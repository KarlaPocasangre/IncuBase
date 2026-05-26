const API_URL = "http://localhost:4000/api";

function buildQueryParams(params = {}) {
  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      queryParams.append(key, value);
    }
  });

  return queryParams.toString();
}

export const obtenerAlertas = async (params = {}) => {
  const queryString = buildQueryParams(params);

  const url = queryString
    ? `${API_URL}/alertas?${queryString}`
    : `${API_URL}/alertas`;

  const response = await fetch(url, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Error al obtener alertas");
  }

  return response.json();
};

export const obtenerResumenAlertas = async () => {
  const response = await fetch(`${API_URL}/alertas/resumen`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Error al obtener resumen de alertas");
  }

  return response.json();
};

export const obtenerAlertaPorId = async (idAlerta) => {
  const response = await fetch(`${API_URL}/alertas/${idAlerta}`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Error al obtener alerta");
  }

  return response.json();
};

export const crearAlerta = async (payload) => {
  const response = await fetch(`${API_URL}/alertas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Error al crear alerta");
  }

  return response.json();
};

export const actualizarEstadoAlerta = async (idAlerta, estado) => {
  const response = await fetch(`${API_URL}/alertas/${idAlerta}/estado`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({
      estado,
    }),
  });

  if (!response.ok) {
    throw new Error("Error al actualizar estado de alerta");
  }

  return response.json();
};

export const resolverAlerta = async (idAlerta, payload = {}) => {
  const response = await fetch(`${API_URL}/alertas/${idAlerta}/resolver`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Error al resolver alerta");
  }

  return response.json();
};

export const eliminarAlerta = async (idAlerta) => {
  const response = await fetch(`${API_URL}/alertas/${idAlerta}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Error al eliminar alerta");
  }

  return response.json();
};
