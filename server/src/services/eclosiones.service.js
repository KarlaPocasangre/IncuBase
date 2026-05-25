const prisma = require("../config/prisma");

function serializeBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
}

function toNumber(value, fieldName) {
  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) {
    throw new Error(`El campo ${fieldName} debe ser numérico`);
  }

  return numberValue;
}

function toNonNegativeNumber(value, fieldName) {
  const numberValue = Number(value || 0);

  if (Number.isNaN(numberValue) || numberValue < 0) {
    throw new Error(
      `El campo ${fieldName} debe ser un número mayor o igual a 0`,
    );
  }

  return numberValue;
}

async function obtenerEstadoNidoPorNombre(nombre) {
  return prisma.estado_nido.findFirst({
    where: {
      nombre: {
        equals: nombre,
        mode: "insensitive",
      },
    },
  });
}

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
    throw new Error("No se encontró la eclosión solicitada");
  }

  return serializeBigInt(eclosion);
}

async function crearEclosion(data, usuarioAutenticado) {
  const idNido = toNumber(data.idNido, "idNido");

  const registradoPor =
    usuarioAutenticado?.id_usuario ||
    usuarioAutenticado?.id ||
    data.registradoPor;

  if (!registradoPor) {
    throw new Error(
      "No se pudo identificar el usuario que registra la eclosión",
    );
  }

  if (!data.fechaHoraEclosion) {
    throw new Error("La fecha y hora de eclosión es obligatoria");
  }

  if (!data.idCondicionMarea) {
    throw new Error("Debe seleccionar la condición de marea");
  }

  const nido = await prisma.nido.findUnique({
    where: {
      id_nido: idNido,
    },
    include: {
      eclosion: true,
    },
  });

  if (!nido) {
    throw new Error("El nido seleccionado no existe");
  }

  if (nido.eclosion) {
    throw new Error("Este nido ya tiene una eclosión registrada");
  }

  const estadoEclosionado = await obtenerEstadoNidoPorNombre("Eclosionado");

  if (!estadoEclosionado) {
    throw new Error('No existe el estado de nido "Eclosionado" en catálogos');
  }

  const payload = {
    id_nido: idNido,
    fecha_hora_eclosion: new Date(data.fechaHoraEclosion),
    neonatos_vivos_fuera_arena: toNonNegativeNumber(
      data.neonatosVivosFueraArena,
      "neonatosVivosFueraArena",
    ),
    neonatos_muertos_fuera_arena: toNonNegativeNumber(
      data.neonatosMuertosFueraArena,
      "neonatosMuertosFueraArena",
    ),
    neonatos_vivos_dentro_arena: toNonNegativeNumber(
      data.neonatosVivosDentroArena,
      "neonatosVivosDentroArena",
    ),
    neonatos_muertos_dentro_arena: toNonNegativeNumber(
      data.neonatosMuertosDentroArena,
      "neonatosMuertosDentroArena",
    ),
    fecha_hora_liberacion: data.fechaHoraLiberacion
      ? new Date(data.fechaHoraLiberacion)
      : null,
    id_condicion_marea: Number(data.idCondicionMarea),
    responsable_liberacion: data.responsableLiberacion || null,
    observaciones: data.observaciones || null,
    registrado_por: Number(registradoPor),
  };

  const eclosionCreada = await prisma.$transaction(async (tx) => {
    const nuevaEclosion = await tx.eclosion.create({
      data: payload,
    });

    await tx.nido.update({
      where: {
        id_nido: idNido,
      },
      data: {
        id_estado_nido: estadoEclosionado.id_estado_nido,
      },
    });

    return nuevaEclosion;
  });

  return obtenerEclosionPorId(eclosionCreada.id_eclosion);
}

async function actualizarEclosion(id, data) {
  const idEclosion = toNumber(id, "idEclosion");

  const eclosionActual = await prisma.eclosion.findUnique({
    where: {
      id_eclosion: idEclosion,
    },
  });

  if (!eclosionActual) {
    throw new Error("No se encontró la eclosión solicitada");
  }

  await prisma.eclosion.update({
    where: {
      id_eclosion: idEclosion,
    },
    data: {
      fecha_hora_eclosion: data.fechaHoraEclosion
        ? new Date(data.fechaHoraEclosion)
        : eclosionActual.fecha_hora_eclosion,
      neonatos_vivos_fuera_arena: toNonNegativeNumber(
        data.neonatosVivosFueraArena,
        "neonatosVivosFueraArena",
      ),
      neonatos_muertos_fuera_arena: toNonNegativeNumber(
        data.neonatosMuertosFueraArena,
        "neonatosMuertosFueraArena",
      ),
      neonatos_vivos_dentro_arena: toNonNegativeNumber(
        data.neonatosVivosDentroArena,
        "neonatosVivosDentroArena",
      ),
      neonatos_muertos_dentro_arena: toNonNegativeNumber(
        data.neonatosMuertosDentroArena,
        "neonatosMuertosDentroArena",
      ),
      fecha_hora_liberacion: data.fechaHoraLiberacion
        ? new Date(data.fechaHoraLiberacion)
        : null,
      id_condicion_marea: data.idCondicionMarea
        ? Number(data.idCondicionMarea)
        : eclosionActual.id_condicion_marea,
      responsable_liberacion: data.responsableLiberacion || null,
      observaciones: data.observaciones || null,
    },
  });

  return obtenerEclosionPorId(idEclosion);
}

async function eliminarEclosion(id) {
  const idEclosion = toNumber(id, "idEclosion");

  const eclosion = await prisma.eclosion.findUnique({
    where: {
      id_eclosion: idEclosion,
    },
  });

  if (!eclosion) {
    throw new Error("No se encontró la eclosión solicitada");
  }

  await prisma.eclosion.delete({
    where: {
      id_eclosion: idEclosion,
    },
  });

  return {
    id_eclosion: idEclosion,
  };
}

module.exports = {
  obtenerEclosiones,
  obtenerResumenEclosiones,
  obtenerEclosionPorId,
  crearEclosion,
  actualizarEclosion,
  eliminarEclosion,
};
