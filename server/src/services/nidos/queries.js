const prisma = require("../../config/prisma");

const { actualizarNidosProximosAEclosion } = require("../nidosEstado.service");

const { serializeBigInt, createError } = require("./helpers");

const obtenerNidos = async () => {
  await actualizarNidosProximosAEclosion();

  const nidos = await prisma.nido.findMany({
    include: {
      estado_nido: true,
      especie: true,
      eclosion: true,
      exhumacion: true,
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
      sector_corral: {
        include: {
          corral: true,
        },
      },
    },
    orderBy: {
      id_nido: "asc",
    },
  });

  return serializeBigInt(nidos);
};

const obtenerNidosPorCorral = async (idCorral) => {
  await actualizarNidosProximosAEclosion();

  const nidos = await prisma.nido.findMany({
    where: {
      sector_corral: {
        id_corral: Number(idCorral),
      },
    },
    include: {
      estado_nido: true,
      especie: true,
      eclosion: true,
      exhumacion: true,
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
      sector_corral: {
        include: {
          corral: true,
        },
      },
    },
    orderBy: {
      id_nido: "asc",
    },
  });

  return serializeBigInt(nidos);
};

const buscarNidoPorCodigo = async (codigoNido) => {
  await actualizarNidosProximosAEclosion();

  if (!codigoNido) {
    throw createError("Debes ingresar un código de nido.", 400);
  }

  const nido = await prisma.nido.findFirst({
    where: {
      codigo_nido: {
        equals: codigoNido,
        mode: "insensitive",
      },
    },
    include: {
      estado_nido: true,
      especie: true,
      eclosion: true,
      exhumacion: true,
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
      sector_corral: {
        include: {
          corral: {
            include: {
              estado_corral: true,
              tipo_corral: true,
            },
          },
        },
      },
    },
  });

  if (!nido) {
    throw createError("No se encontró un nido con ese código.", 404);
  }

  return serializeBigInt(nido);
};

module.exports = {
  obtenerNidos,
  obtenerNidosPorCorral,
  buscarNidoPorCodigo,
};