const prisma = require("../../config/prisma");

const {
  serializeBigInt,
  createError,
  toBigInt,
  formatCorral,
} = require("./helpers");

const obtenerStatsCorrales = async () => {
  const total = await prisma.corral.count();

  const estados = await prisma.estado_corral.findMany({
    include: {
      _count: {
        select: {
          corral: true,
        },
      },
    },
  });

  const stats = {
    total,
    activos: 0,
    cerrados: 0,
    mantenimiento: 0,
  };

  estados.forEach((estado) => {
    const nombre = estado.nombre.toLowerCase();

    if (nombre === "activo") {
      stats.activos = estado._count.corral;
    }

    if (nombre === "cerrado") {
      stats.cerrados = estado._count.corral;
    }

    if (nombre === "en mantenimiento") {
      stats.mantenimiento = estado._count.corral;
    }
  });

  return stats;
};

const obtenerCorrales = async (filtros = {}) => {
  const { search, idTipoCorral, idEstadoCorral, fechaInicio, fechaFin } =
    filtros;

  const where = {};

  if (search) {
    where.OR = [
      {
        codigo: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        ubicacion: {
          contains: search,
          mode: "insensitive",
        },
      },
    ];
  }

  if (idTipoCorral) {
    where.id_tipo_corral = Number(idTipoCorral);
  }

  if (idEstadoCorral) {
    where.id_estado_corral = Number(idEstadoCorral);
  }

  if (fechaInicio || fechaFin) {
    where.fecha_instalacion = {};

    if (fechaInicio) {
      where.fecha_instalacion.gte = new Date(fechaInicio);
    }

    if (fechaFin) {
      where.fecha_instalacion.lte = new Date(fechaFin);
    }
  }

  const corrales = await prisma.corral.findMany({
    where,
    include: {
      tipo_corral: true,
      estado_corral: true,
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
      id_corral: "asc",
    },
  });

  const stats = await obtenerStatsCorrales();

  return serializeBigInt({
    corrales: corrales.map(formatCorral),
    stats,
  });
};

const obtenerCorralPorId = async (idCorral) => {
  const idCorralBigInt = toBigInt(idCorral, "idCorral");

  const corral = await prisma.corral.findUnique({
    where: {
      id_corral: idCorralBigInt,
    },
    include: {
      tipo_corral: true,
      estado_corral: true,
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
      sector_corral: {
        orderBy: [
          {
            fila: "asc",
          },
          {
            columna: "asc",
          },
        ],
      },
    },
  });

  if (!corral) return null;

  return serializeBigInt(formatCorral(corral));
};

const obtenerSectoresPorCorral = async (idCorral) => {
  const idCorralBigInt = toBigInt(idCorral, "idCorral");

  const corral = await prisma.corral.findUnique({
    where: {
      id_corral: idCorralBigInt,
    },
    select: {
      id_corral: true,
      codigo: true,
    },
  });

  if (!corral) {
    throw createError("El corral seleccionado no existe", 404);
  }

  const sectores = await prisma.sector_corral.findMany({
    where: {
      id_corral: idCorralBigInt,
    },
    include: {
      nido: {
        select: {
          id_nido: true,
          codigo_nido: true,
          estado_nido: {
            select: {
              nombre: true,
            },
          },
        },
      },
    },
    orderBy: [
      {
        fila: "asc",
      },
      {
        columna: "asc",
      },
    ],
  });

  const sectoresFormateados = sectores.map((sector) => {
    const nidoActivo = sector.nido?.[0] || null;

    return {
      id: sector.id_sector_corral,
      idSectorCorral: sector.id_sector_corral,
      idCorral: sector.id_corral,
      codigo: sector.codigo_sector,
      fila: sector.fila,
      columna: sector.columna,
      descripcion: `Fila ${sector.fila} · Columna ${sector.columna}`,
      tieneNido: Boolean(nidoActivo),
      nido: nidoActivo
        ? {
            id: nidoActivo.id_nido,
            codigo: nidoActivo.codigo_nido,
            estado: nidoActivo.estado_nido?.nombre || "Sin estado",
          }
        : null,
    };
  });

  return serializeBigInt(sectoresFormateados);
};

module.exports = {
  obtenerStatsCorrales,
  obtenerCorrales,
  obtenerCorralPorId,
  obtenerSectoresPorCorral,
};