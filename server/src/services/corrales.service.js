const prisma = require("../config/prisma");

const TOTAL_FILAS_CORRAL = 6;
const TOTAL_COLUMNAS_CORRAL = 8;

const serializeBigInt = (data) => {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
};

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const toBigInt = (value, fieldName) => {
  if (value === null || value === undefined || value === "") {
    throw createError(`El campo ${fieldName} es obligatorio`);
  }

  const numberValue = Number(value);

  if (
    Number.isNaN(numberValue) ||
    !Number.isInteger(numberValue) ||
    numberValue <= 0
  ) {
    throw createError(`El campo ${fieldName} debe ser un identificador válido`);
  }

  return BigInt(numberValue);
};

const formatCorral = (corral) => {
  return {
    id_corral: corral.id_corral,
    id: corral.id_corral,

    codigo: corral.codigo,
    ubicacion: corral.ubicacion,

    fechaInstalacion: corral.fecha_instalacion,
    fechaCreacion: corral.fecha_creacion,

    idTipoCorral: corral.id_tipo_corral,
    idEstadoCorral: corral.id_estado_corral,

    tipo: corral.tipo_corral?.nombre || "Sin tipo",
    estado: corral.estado_corral?.nombre || "Sin estado",

    observaciones: corral.observaciones || "",

    creadoPor: corral.creado_por,

    usuario: corral.usuario
      ? {
          idUsuario: corral.usuario.id_usuario,
          nombre: corral.usuario.nombre,
          apellido: corral.usuario.apellido,
          email: corral.usuario.email,
        }
      : null,

    tipo_corral: corral.tipo_corral,
    estado_corral: corral.estado_corral,
    sectores: corral.sector_corral || [],
  };
};

const generarSectoresCorral = (idCorral, codigoCorral) => {
  const sectores = [];

  for (let fila = 1; fila <= TOTAL_FILAS_CORRAL; fila += 1) {
    for (let columna = 1; columna <= TOTAL_COLUMNAS_CORRAL; columna += 1) {
      sectores.push({
        id_corral: idCorral,
        fila,
        columna,
        codigo_sector: `${codigoCorral}-F${fila}-C${columna}`,
      });
    }
  }

  return sectores;
};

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

const generarCodigoCorral = async () => {
  const ultimoCorral = await prisma.corral.findFirst({
    orderBy: {
      id_corral: "desc",
    },
  });

  const siguienteNumero = ultimoCorral ? Number(ultimoCorral.id_corral) + 1 : 1;

  return `COR-${String(siguienteNumero).padStart(4, "0")}`;
};

const crearCorral = async (data) => {
  const codigoGenerado = await generarCodigoCorral();

  const corralCreado = await prisma.$transaction(async (tx) => {
    const corral = await tx.corral.create({
      data: {
        codigo: codigoGenerado,
        ubicacion: data.ubicacion,
        fecha_instalacion: new Date(data.fechaInstalacion),
        id_tipo_corral: Number(data.idTipoCorral),
        id_estado_corral: Number(data.idEstadoCorral),
        observaciones: data.observaciones || null,
        creado_por: Number(data.creadoPor),
      },
    });

    const sectores = generarSectoresCorral(corral.id_corral, corral.codigo);

    await tx.sector_corral.createMany({
      data: sectores,
      skipDuplicates: true,
    });

    return tx.corral.findUnique({
      where: {
        id_corral: corral.id_corral,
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
  });

  return serializeBigInt(formatCorral(corralCreado));
};

const actualizarCorral = async (idCorral, data) => {
  const idCorralBigInt = toBigInt(idCorral, "idCorral");

  const corralExiste = await prisma.corral.findUnique({
    where: {
      id_corral: idCorralBigInt,
    },
  });

  if (!corralExiste) {
    throw new Error("CORRAL_NO_ENCONTRADO");
  }

  const corral = await prisma.corral.update({
    where: {
      id_corral: idCorralBigInt,
    },
    data: {
      ubicacion: data.ubicacion,
      fecha_instalacion: new Date(data.fechaInstalacion),
      id_tipo_corral: Number(data.idTipoCorral),
      id_estado_corral: Number(data.idEstadoCorral),
      observaciones: data.observaciones || null,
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
    },
  });

  return serializeBigInt(formatCorral(corral));
};

const cerrarCorral = async (idCorral) => {
  const idCorralBigInt = toBigInt(idCorral, "idCorral");

  const corralExiste = await prisma.corral.findUnique({
    where: {
      id_corral: idCorralBigInt,
    },
  });

  if (!corralExiste) {
    throw new Error("CORRAL_NO_ENCONTRADO");
  }

  const estadoCerrado = await prisma.estado_corral.findFirst({
    where: {
      nombre: {
        equals: "Cerrado",
        mode: "insensitive",
      },
    },
  });

  if (!estadoCerrado) {
    throw new Error("ESTADO_CERRADO_NO_EXISTE");
  }

  const corral = await prisma.corral.update({
    where: {
      id_corral: idCorralBigInt,
    },
    data: {
      id_estado_corral: estadoCerrado.id_estado_corral,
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
    },
  });

  return serializeBigInt(formatCorral(corral));
};

module.exports = {
  obtenerCorrales,
  obtenerCorralPorId,
  obtenerSectoresPorCorral,
  crearCorral,
  actualizarCorral,
  cerrarCorral,
};
