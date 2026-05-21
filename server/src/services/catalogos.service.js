const prisma = require("../config/prisma");

const obtenerRoles = async () => {
  return prisma.rol.findMany({
    select: {
      id_rol: true,
      nombre_rol: true,
      descripcion: true,
    },
    orderBy: {
      id_rol: "asc",
    },
  });
};

const obtenerEstadosUsuario = async () => {
  return prisma.estado_usuario.findMany({
    select: {
      id_estado_usuario: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_estado_usuario: "asc",
    },
  });
};

const obtenerTiposCorral = async () => {
  return prisma.tipo_corral.findMany({
    select: {
      id_tipo_corral: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_tipo_corral: "asc",
    },
  });
};

const obtenerEstadosCorral = async () => {
  return prisma.estado_corral.findMany({
    select: {
      id_estado_corral: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_estado_corral: "asc",
    },
  });
};

const obtenerEstadosNido = async () => {
  return prisma.estado_nido.findMany({
    select: {
      id_estado_nido: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_estado_nido: "asc",
    },
  });
};

const obtenerEspecies = async () => {
  return prisma.especie.findMany({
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
};

const obtenerTiposAlerta = async () => {
  return prisma.tipo_alerta.findMany({
    select: {
      id_tipo_alerta: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_tipo_alerta: "asc",
    },
  });
};

const obtenerTiposDepredador = async () => {
  return prisma.tipo_depredador.findMany({
    select: {
      id_tipo_depredador: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_tipo_depredador: "asc",
    },
  });
};

const obtenerCondicionesMarea = async () => {
  return prisma.condicion_marea.findMany({
    select: {
      id_condicion_marea: true,
      nombre: true,
      descripcion: true,
    },
    orderBy: {
      id_condicion_marea: "asc",
    },
  });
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
