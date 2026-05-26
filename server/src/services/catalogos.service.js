const prisma = require("../config/prisma");

function serializeBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
}

const obtenerRoles = async () => {
  const roles = await prisma.rol.findMany({
    select: {
      id_rol: true,
      nombre_rol: true,
      descripcion: true,
    },
    orderBy: {
      id_rol: "asc",
    },
  });

  return serializeBigInt(roles);
};

const obtenerEstadosUsuario = async () => {
  const estados = await prisma.estado_usuario.findMany({
    select: {
      id_estado_usuario: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_estado_usuario: "asc",
    },
  });

  return serializeBigInt(estados);
};

const obtenerTiposCorral = async () => {
  const tipos = await prisma.tipo_corral.findMany({
    select: {
      id_tipo_corral: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_tipo_corral: "asc",
    },
  });

  return serializeBigInt(tipos);
};

const obtenerEstadosCorral = async () => {
  const estados = await prisma.estado_corral.findMany({
    select: {
      id_estado_corral: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_estado_corral: "asc",
    },
  });

  return serializeBigInt(estados);
};

const obtenerEstadosNido = async () => {
  const estados = await prisma.estado_nido.findMany({
    select: {
      id_estado_nido: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_estado_nido: "asc",
    },
  });

  return serializeBigInt(estados);
};

const obtenerEspecies = async () => {
  const especies = await prisma.especie.findMany({
    select: {
      id_especie: true,
      nombre_comun: true,
      nombre_cientifico: true,
      descripcion: true,
    },
    orderBy: {
      nombre_comun: "asc",
    },
  });

  return serializeBigInt(especies);
};

const obtenerTiposAlerta = async () => {
  const tipos = await prisma.tipo_alerta.findMany({
    select: {
      id_tipo_alerta: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_tipo_alerta: "asc",
    },
  });

  return serializeBigInt(tipos);
};

const obtenerTiposDepredador = async () => {
  const tipos = await prisma.tipo_depredador.findMany({
    select: {
      id_tipo_depredador: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_tipo_depredador: "asc",
    },
  });

  return serializeBigInt(tipos);
};

const obtenerCondicionesMarea = async () => {
  const condiciones = await prisma.condicion_marea.findMany({
    select: {
      id_condicion_marea: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_condicion_marea: "asc",
    },
  });

  return serializeBigInt(condiciones);
};

module.exports = {
  obtenerRoles,
  obtenerEstadosUsuario,
  obtenerTiposCorral,
  obtenerEstadosCorral,
  obtenerEstadosNido,
  obtenerEspecies,
  obtenerTiposAlerta,
  obtenerTiposDepredador,
  obtenerCondicionesMarea,
};
