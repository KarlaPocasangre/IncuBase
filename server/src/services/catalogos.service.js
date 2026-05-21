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

module.exports = {
  obtenerRoles,
  obtenerEstadosUsuario,
  obtenerEspecies,
  obtenerTiposCorral,
};
