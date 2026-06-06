const prisma = require("../../config/prisma");

const { serializeBigInt, createError, toNumber } = require("./helpers");

async function obtenerEclosiones(filters = {}) {
  const { busqueda, marea, responsable, fechaInicio, fechaFin } = filters;

  const where = {};

  if (marea) {
    where.id_condicion_marea = Number(marea);
  }

  if (responsable) {
    where.registrado_por = Number(responsable);
  }

  if (fechaInicio || fechaFin) {
    where.fecha_hora_eclosion = {};

    if (fechaInicio) {
      where.fecha_hora_eclosion.gte = new Date(fechaInicio);
    }

    if (fechaFin) {
      where.fecha_hora_eclosion.lte = new Date(fechaFin);
    }
  }

  if (busqueda) {
    where.OR = [
      {
        nido: {
          codigo_nido: {
            contains: busqueda,
            mode: "insensitive",
          },
        },
      },
      {
        usuario: {
          nombre: {
            contains: busqueda,
            mode: "insensitive",
          },
        },
      },
      {
        usuario: {
          apellido: {
            contains: busqueda,
            mode: "insensitive",
          },
        },
      },
      {
        responsable_liberacion: {
          contains: busqueda,
          mode: "insensitive",
        },
      },
    ];
  }

  const eclosiones = await prisma.eclosion.findMany({
    where,
    include: {
      nido: {
        select: {
          id_nido: true,
          codigo_nido: true,
          cantidad_huevos: true,
          fecha_hora_siembra: true,
          fecha_hora_desove: true,
          estado_nido: {
            select: {
              nombre: true,
            },
          },
          especie: {
            select: {
              nombre_comun: true,
              nombre_cientifico: true,
            },
          },
        },
      },
      condicion_marea: {
        select: {
          id_condicion_marea: true,
          nombre: true,
        },
      },
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
    },
    orderBy: {
      fecha_hora_eclosion: "desc",
    },
  });

  return serializeBigInt(eclosiones);
}

async function obtenerResumenEclosiones() {
  const eclosiones = await prisma.eclosion.findMany();

  const totalEclosiones = eclosiones.reduce((total, item) => {
    return (
      total +
      Number(item.neonatos_vivos_fuera_arena || 0) +
      Number(item.neonatos_muertos_fuera_arena || 0) +
      Number(item.neonatos_vivos_dentro_arena || 0) +
      Number(item.neonatos_muertos_dentro_arena || 0)
    );
  }, 0);

  const neonatosVivos = eclosiones.reduce((total, item) => {
    return (
      total +
      Number(item.neonatos_vivos_fuera_arena || 0) +
      Number(item.neonatos_vivos_dentro_arena || 0)
    );
  }, 0);

  const neonatosMuertos = eclosiones.reduce((total, item) => {
    return (
      total +
      Number(item.neonatos_muertos_fuera_arena || 0) +
      Number(item.neonatos_muertos_dentro_arena || 0)
    );
  }, 0);

  const tasaSupervivencia =
    totalEclosiones > 0 ? (neonatosVivos / totalEclosiones) * 100 : 0;

  return {
    totalEclosiones,
    neonatosVivos,
    neonatosMuertos,
    tasaSupervivencia: Number(tasaSupervivencia.toFixed(2)),
  };
}

async function obtenerEclosionPorId(id) {
  const idEclosion = toNumber(id, "idEclosion");

  const eclosion = await prisma.eclosion.findUnique({
    where: {
      id_eclosion: idEclosion,
    },
    include: {
      nido: {
        include: {
          especie: true,
          estado_nido: true,
          sector_corral: {
            include: {
              corral: true,
            },
          },
        },
      },
      condicion_marea: true,
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
    },
  });

  if (!eclosion) {
    throw createError("No se encontró la eclosión solicitada", 404);
  }

  return serializeBigInt(eclosion);
}

module.exports = {
  obtenerEclosiones,
  obtenerResumenEclosiones,
  obtenerEclosionPorId,
};