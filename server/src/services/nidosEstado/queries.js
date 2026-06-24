const prisma = require("../../config/prisma");

const {
  ESTADOS_NIDO,
  TIPOS_ALERTA,
} = require("../../constants/nidos.constants");

async function obtenerCatalogosEstadoNido() {
  const [estadoEnIncubacion, estadoProximo, tipoAlerta] = await Promise.all([
    prisma.estado_nido.findUnique({
      where: {
        nombre: ESTADOS_NIDO.EN_INCUBACION,
      },
    }),

    prisma.estado_nido.findUnique({
      where: {
        nombre: ESTADOS_NIDO.PROXIMO_ECLOSION,
      },
    }),

    prisma.tipo_alerta.findUnique({
      where: {
        nombre: TIPOS_ALERTA.NIDO_PROXIMO_ECLOSION,
      },
    }),
  ]);

  return {
    estadoEnIncubacion,
    estadoProximo,
    tipoAlerta,
  };
}

async function obtenerNidosEnIncubacion(idEstadoEnIncubacion) {
  return prisma.nido.findMany({
    where: {
      id_estado_nido: idEstadoEnIncubacion,
    },
    include: {
      sector_corral: {
        include: {
          corral: true,
        },
      },
    },
  });
}

module.exports = {
  obtenerCatalogosEstadoNido,
  obtenerNidosEnIncubacion,
};