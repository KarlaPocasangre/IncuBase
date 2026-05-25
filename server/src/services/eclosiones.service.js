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

function toOptionalText(value) {
  if (value === undefined || value === null) return null;

  const text = String(value).trim();

  return text.length > 0 ? text : null;
}

function toDate(value, fieldName) {
  if (!value) {
    throw new Error(`El campo ${fieldName} es obligatorio`);
  }

  const dateValue = new Date(value);

  if (Number.isNaN(dateValue.getTime())) {
    throw new Error(`El campo ${fieldName} debe ser una fecha válida`);
  }

  return dateValue;
}

function toOptionalDate(value, fieldName) {
  if (!value) return null;

  const dateValue = new Date(value);

  if (Number.isNaN(dateValue.getTime())) {
    throw new Error(`El campo ${fieldName} debe ser una fecha válida`);
  }

  return dateValue;
}

function validateNotFuture(dateValue, fieldName) {
  const now = new Date();

  if (dateValue && dateValue.getTime() > now.getTime()) {
    throw new Error(`La ${fieldName} no puede ser una fecha futura`);
  }
}

function toNonNegativeInteger(value, fieldName) {
  const numberValue = Number(value ?? 0);

  if (Number.isNaN(numberValue)) {
    throw new Error(`El campo ${fieldName} debe ser numérico`);
  }

  if (!Number.isInteger(numberValue)) {
    throw new Error(`El campo ${fieldName} debe ser un número entero`);
  }

  if (numberValue < 0) {
    throw new Error(`El campo ${fieldName} no puede ser negativo`);
  }

  return numberValue;
}

function getTotalNeonatos(data) {
  return (
    Number(data.neonatos_vivos_fuera_arena || 0) +
    Number(data.neonatos_muertos_fuera_arena || 0) +
    Number(data.neonatos_vivos_dentro_arena || 0) +
    Number(data.neonatos_muertos_dentro_arena || 0)
  );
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

async function validarCondicionMarea(idCondicionMarea) {
  if (!idCondicionMarea) {
    throw new Error("Debe seleccionar la condición de marea");
  }

  const id = toNumber(idCondicionMarea, "idCondicionMarea");

  const condicionMarea = await prisma.condicion_marea.findUnique({
    where: {
      id_condicion_marea: id,
    },
  });

  if (!condicionMarea) {
    throw new Error("La condición de marea seleccionada no existe");
  }

  return condicionMarea;
}

function buildEclosionPayload(data, eclosionActual = null) {
  const fechaHoraEclosion = data.fechaHoraEclosion
    ? toDate(data.fechaHoraEclosion, "fechaHoraEclosion")
    : eclosionActual?.fecha_hora_eclosion;

  if (!fechaHoraEclosion) {
    throw new Error("La fecha y hora de eclosión es obligatoria");
  }

  const fechaHoraLiberacion = data.fechaHoraLiberacion
    ? toOptionalDate(data.fechaHoraLiberacion, "fechaHoraLiberacion")
    : null;

  validateNotFuture(fechaHoraEclosion, "fecha de eclosión");
  validateNotFuture(fechaHoraLiberacion, "fecha de liberación");

  if (
    fechaHoraLiberacion &&
    fechaHoraEclosion.getTime() > fechaHoraLiberacion.getTime()
  ) {
    throw new Error(
      "La fecha de eclosión no puede ser mayor que la fecha de liberación",
    );
  }

  const responsableLiberacion = toOptionalText(data.responsableLiberacion);

  if (fechaHoraLiberacion && !responsableLiberacion) {
    throw new Error(
      "Debe indicar el responsable de liberación cuando existe fecha de liberación",
    );
  }

  if (!fechaHoraLiberacion && responsableLiberacion) {
    throw new Error(
      "Debe indicar la fecha de liberación cuando existe responsable de liberación",
    );
  }

  const observaciones = toOptionalText(data.observaciones);

  if (observaciones && observaciones.length > 1000) {
    throw new Error("Las observaciones no pueden superar los 1000 caracteres");
  }

  const payload = {
    fecha_hora_eclosion: fechaHoraEclosion,
    neonatos_vivos_fuera_arena: toNonNegativeInteger(
      data.neonatosVivosFueraArena,
      "neonatos vivos fuera de la arena",
    ),
    neonatos_muertos_fuera_arena: toNonNegativeInteger(
      data.neonatosMuertosFueraArena,
      "neonatos muertos fuera de la arena",
    ),
    neonatos_vivos_dentro_arena: toNonNegativeInteger(
      data.neonatosVivosDentroArena,
      "neonatos vivos dentro de la arena",
    ),
    neonatos_muertos_dentro_arena: toNonNegativeInteger(
      data.neonatosMuertosDentroArena,
      "neonatos muertos dentro de la arena",
    ),
    fecha_hora_liberacion: fechaHoraLiberacion,
    id_condicion_marea: toNumber(data.idCondicionMarea, "idCondicionMarea"),
    responsable_liberacion: responsableLiberacion,
    observaciones,
  };

  const totalNeonatos = getTotalNeonatos(payload);

  if (totalNeonatos <= 0) {
    throw new Error("Debe registrar al menos un neonato vivo o muerto");
  }

  return payload;
}

function validarCoherenciaConNido(payload, nido) {
  if (!nido) {
    throw new Error("El nido asociado a la eclosión no existe");
  }

  const totalNeonatos = getTotalNeonatos(payload);
  const cantidadHuevos = Number(nido.cantidad_huevos || 0);

  if (cantidadHuevos > 0 && totalNeonatos > cantidadHuevos) {
    throw new Error(
      `El total de neonatos (${totalNeonatos}) no puede superar la cantidad de huevos del nido (${cantidadHuevos})`,
    );
  }

  const fechaSiembra = nido.fecha_hora_siembra
    ? new Date(nido.fecha_hora_siembra)
    : null;

  const fechaDesove = nido.fecha_hora_desove
    ? new Date(nido.fecha_hora_desove)
    : null;

  const fechaReferencia = fechaSiembra || fechaDesove;

  if (
    fechaReferencia &&
    payload.fecha_hora_eclosion.getTime() < fechaReferencia.getTime()
  ) {
    throw new Error(
      "La fecha de eclosión no puede ser anterior a la fecha de siembra o desove del nido",
    );
  }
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

  await validarCondicionMarea(data.idCondicionMarea);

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

  const payload = buildEclosionPayload(data);

  validarCoherenciaConNido(payload, nido);

  const eclosionCreada = await prisma.$transaction(async (tx) => {
    const nuevaEclosion = await tx.eclosion.create({
      data: {
        id_nido: idNido,
        ...payload,
        registrado_por: Number(registradoPor),
      },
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
    include: {
      nido: true,
    },
  });

  if (!eclosionActual) {
    throw new Error("No se encontró la eclosión solicitada");
  }

  await validarCondicionMarea(data.idCondicionMarea);

  const payload = buildEclosionPayload(data, eclosionActual);

  validarCoherenciaConNido(payload, eclosionActual.nido);

  await prisma.eclosion.update({
    where: {
      id_eclosion: idEclosion,
    },
    data: payload,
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
