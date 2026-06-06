const prisma = require("../../config/prisma");

const {
  serializeBigInt,
  createError,
  toNumber,
} = require("./helpers");

async function obtenerExhumaciones(filters = {}) {
  const { busqueda, search, depredacion, responsable, fechaInicio, fechaFin } =
    filters;

  const textoBusqueda = busqueda || search || "";
  const where = {};

  if (depredacion && depredacion !== "Todos") {
    if (depredacion === "true") {
      where.evidencia_depredacion = true;
    } else if (depredacion === "false") {
      where.evidencia_depredacion = false;
    } else if (depredacion === "Sin depredación") {
      where.evidencia_depredacion = false;
    } else {
      where.evidencia_depredacion = true;
      where.tipo_depredador = {
        nombre: {
          equals: depredacion,
          mode: "insensitive",
        },
      };
    }
  }

  if (fechaInicio || fechaFin) {
    where.fecha_hora_exhumacion = {};

    if (fechaInicio) {
      where.fecha_hora_exhumacion.gte = new Date(`${fechaInicio}T00:00:00`);
    }

    if (fechaFin) {
      where.fecha_hora_exhumacion.lte = new Date(`${fechaFin}T23:59:59`);
    }
  }

  if (responsable && responsable !== "Todos") {
    const responsableNumber = Number(responsable);

    if (!Number.isNaN(responsableNumber)) {
      where.realizado_por = responsableNumber;
    } else {
      where.usuario = {
        OR: [
          {
            nombre: {
              contains: responsable,
              mode: "insensitive",
            },
          },
          {
            apellido: {
              contains: responsable,
              mode: "insensitive",
            },
          },
        ],
      };
    }
  }

  if (textoBusqueda) {
    where.OR = [
      {
        nido: {
          codigo_nido: {
            contains: textoBusqueda,
            mode: "insensitive",
          },
        },
      },
      {
        usuario: {
          nombre: {
            contains: textoBusqueda,
            mode: "insensitive",
          },
        },
      },
      {
        usuario: {
          apellido: {
            contains: textoBusqueda,
            mode: "insensitive",
          },
        },
      },
    ];
  }

  const [exhumaciones, depredadores, responsablesRaw] = await Promise.all([
    prisma.exhumacion.findMany({
      where,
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
        usuario: {
          select: {
            id_usuario: true,
            nombre: true,
            apellido: true,
            email: true,
          },
        },
        tipo_depredador: {
          select: {
            id_tipo_depredador: true,
            nombre: true,
          },
        },
      },
      orderBy: {
        fecha_hora_exhumacion: "desc",
      },
    }),

    prisma.tipo_depredador.findMany({
      orderBy: {
        nombre: "asc",
      },
    }),

    prisma.exhumacion.findMany({
      distinct: ["realizado_por"],
      include: {
        usuario: {
          select: {
            id_usuario: true,
            nombre: true,
            apellido: true,
          },
        },
      },
      orderBy: {
        realizado_por: "asc",
      },
    }),
  ]);

  const totalExhumaciones = exhumaciones.length;

  const exhumacionesConDepredacion = exhumaciones.filter(
    (item) => item.evidencia_depredacion,
  ).length;

  const mortalidadEnNidos = exhumaciones.reduce((total, item) => {
    return total + Number(item.neonatos_muertos_en_nido || 0);
  }, 0);

  const porcentajesEclosion = exhumaciones
    .map((item) => {
      const huevos = Number(item.nido?.cantidad_huevos || 0);
      const cascarones = Number(item.cascarones_eclosionados || 0);

      if (huevos <= 0) return null;

      return (cascarones / huevos) * 100;
    })
    .filter((value) => value !== null);

  const promedioEclosion =
    porcentajesEclosion.length > 0
      ? porcentajesEclosion.reduce((total, value) => total + value, 0) /
        porcentajesEclosion.length
      : 0;

  const data = exhumaciones.map((item) => {
    const responsableNombre = item.usuario
      ? `${item.usuario.nombre} ${item.usuario.apellido}`.trim()
      : "Sin responsable";

    const depredacionLabel = item.evidencia_depredacion
      ? item.tipo_depredador?.nombre || "Depredador no especificado"
      : "Sin depredación";

    return {
      id: item.id_exhumacion,
      idExhumacion: item.id_exhumacion,

      idNido: item.id_nido,
      nido: item.nido?.codigo_nido || "Sin nido",
      codigoNido: item.nido?.codigo_nido || "Sin nido",

      especie: item.nido?.especie?.nombre_comun || "Sin especie",
      corral: item.nido?.sector_corral?.corral?.codigo || "Sin corral",

      fechaExhumacion: item.fecha_hora_exhumacion,
      fechaHoraExhumacion: item.fecha_hora_exhumacion,

      eclosionados: Number(item.cascarones_eclosionados || 0),
      noEclosionados: Number(item.huevos_no_eclosionados || 0),
      embrionesMuertos: Number(item.embriones_muertos || 0),
      huevosSinEmbrion: Number(item.huevos_sin_embrion || 0),
      neonatosMuertosEnNido: Number(item.neonatos_muertos_en_nido || 0),

      evidenciaDepredacion: Boolean(item.evidencia_depredacion),
      depredacion: depredacionLabel,
      tipoDepredador: item.tipo_depredador?.nombre || "",
      idTipoDepredador: item.id_tipo_depredador || "",

      responsable: responsableNombre,
      realizadoPor: item.realizado_por,

      observaciones: item.observaciones || "",

      raw: item,
    };
  });

  const responsables = responsablesRaw
    .map((item) => item.usuario)
    .filter(Boolean)
    .map((usuario) => ({
      value: String(usuario.id_usuario),
      label: `${usuario.nombre} ${usuario.apellido}`.trim(),
    }));

  return serializeBigInt({
    exhumaciones: data,
    stats: {
      totalExhumaciones,
      exhumacionesConDepredacion,
      promedioEclosion: Number(promedioEclosion.toFixed(2)),
      mortalidadEnNidos,
    },
    filtros: {
      depredadores: [
        {
          value: "Todos",
          label: "Todos",
        },
        {
          value: "Sin depredación",
          label: "Sin depredación",
        },
        ...depredadores.map((depredador) => ({
          value: depredador.nombre,
          label: depredador.nombre,
        })),
      ],

      tiposDepredador: depredadores.map((depredador) => ({
        value: String(depredador.id_tipo_depredador),
        label: depredador.nombre,
      })),

      responsables: [
        {
          value: "Todos",
          label: "Todos",
        },
        ...responsables,
      ],
    },
  });
}

async function obtenerResumenExhumaciones() {
  const exhumaciones = await prisma.exhumacion.findMany({
    include: {
      nido: {
        select: {
          cantidad_huevos: true,
        },
      },
    },
  });

  const totalExhumaciones = exhumaciones.length;

  const exhumacionesConDepredacion = exhumaciones.filter(
    (item) => item.evidencia_depredacion,
  ).length;

  const mortalidadEnNidos = exhumaciones.reduce((total, item) => {
    return total + Number(item.neonatos_muertos_en_nido || 0);
  }, 0);

  const porcentajesEclosion = exhumaciones
    .map((item) => {
      const huevos = Number(item.nido?.cantidad_huevos || 0);
      const cascarones = Number(item.cascarones_eclosionados || 0);

      if (huevos <= 0) return null;

      return (cascarones / huevos) * 100;
    })
    .filter((value) => value !== null);

  const promedioEclosion =
    porcentajesEclosion.length > 0
      ? porcentajesEclosion.reduce((total, value) => total + value, 0) /
        porcentajesEclosion.length
      : 0;

  return {
    totalExhumaciones,
    exhumacionesConDepredacion,
    promedioEclosion: Number(promedioEclosion.toFixed(2)),
    mortalidadEnNidos,
  };
}

async function obtenerExhumacionPorId(id) {
  const idExhumacion = toNumber(id, "idExhumacion");

  const exhumacion = await prisma.exhumacion.findUnique({
    where: {
      id_exhumacion: idExhumacion,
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
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
      tipo_depredador: true,
    },
  });

  if (!exhumacion) {
    throw createError("No se encontró la exhumación solicitada", 404);
  }

  return serializeBigInt(exhumacion);
}

module.exports = {
  obtenerExhumaciones,
  obtenerResumenExhumaciones,
  obtenerExhumacionPorId,
};