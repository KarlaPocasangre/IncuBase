const prisma = require("../config/prisma");

function serializeBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function hasOwn(data, field) {
  return Object.prototype.hasOwnProperty.call(data, field);
}

function toNumber(value, fieldName) {
  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) {
    throw createError(`El campo ${fieldName} debe ser numérico`);
  }

  return numberValue;
}

function toNonNegativeNumber(value, fieldName) {
  const numberValue = Number(value || 0);

  if (Number.isNaN(numberValue) || numberValue < 0) {
    throw createError(
      `El campo ${fieldName} debe ser un número mayor o igual a 0`,
    );
  }

  return numberValue;
}

function validarFechaObligatoria(value, fieldName) {
  if (!value) {
    throw createError(`${fieldName} es obligatoria`);
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw createError(`${fieldName} no es válida`);
  }

  return date;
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

async function obtenerTipoAlertaPorNombre(nombre) {
  return prisma.tipo_alerta.findFirst({
    where: {
      nombre: {
        equals: nombre,
        mode: "insensitive",
      },
    },
  });
}

function validarCamposPermitidosActualizacion(data) {
  const camposPermitidos = [
    "fechaHoraExhumacion",
    "huevosSinEmbrion",
    "embrionesMuertos",
    "huevosNoEclosionados",
    "neonatosMuertosEnNido",
    "evidenciaDepredacion",
    "idTipoDepredador",
    "cascaronesEclosionados",
    "observaciones",
  ];

  if (hasOwn(data, "idNido") || hasOwn(data, "id_nido")) {
    throw createError(
      "No se puede cambiar el nido asociado a una exhumación registrada.",
      400,
    );
  }

  const camposNoPermitidos = Object.keys(data).filter(
    (campo) => !camposPermitidos.includes(campo),
  );

  if (camposNoPermitidos.length > 0) {
    throw createError(
      `Solo se pueden editar datos operativos de la exhumación. Campos no permitidos: ${camposNoPermitidos.join(
        ", ",
      )}.`,
      400,
    );
  }
}

function buildPayloadActualizacionExhumacion(data, exhumacionActual) {
  const fechaExhumacion = hasOwn(data, "fechaHoraExhumacion")
    ? validarFechaObligatoria(
        data.fechaHoraExhumacion,
        "La fecha y hora de exhumación",
      )
    : exhumacionActual.fecha_hora_exhumacion;

  const evidenciaDepredacion = hasOwn(data, "evidenciaDepredacion")
    ? Boolean(data.evidenciaDepredacion)
    : Boolean(exhumacionActual.evidencia_depredacion);

  let idTipoDepredador = exhumacionActual.id_tipo_depredador || null;

  if (evidenciaDepredacion) {
    idTipoDepredador = hasOwn(data, "idTipoDepredador")
      ? Number(data.idTipoDepredador)
      : idTipoDepredador;

    if (!idTipoDepredador) {
      throw createError("Debe seleccionar el tipo de depredador");
    }
  } else {
    idTipoDepredador = null;
  }

  return {
    fecha_hora_exhumacion: fechaExhumacion,

    huevos_sin_embrion: hasOwn(data, "huevosSinEmbrion")
      ? toNonNegativeNumber(data.huevosSinEmbrion, "huevosSinEmbrion")
      : Number(exhumacionActual.huevos_sin_embrion || 0),

    embriones_muertos: hasOwn(data, "embrionesMuertos")
      ? toNonNegativeNumber(data.embrionesMuertos, "embrionesMuertos")
      : Number(exhumacionActual.embriones_muertos || 0),

    huevos_no_eclosionados: hasOwn(data, "huevosNoEclosionados")
      ? toNonNegativeNumber(data.huevosNoEclosionados, "huevosNoEclosionados")
      : Number(exhumacionActual.huevos_no_eclosionados || 0),

    neonatos_muertos_en_nido: hasOwn(data, "neonatosMuertosEnNido")
      ? toNonNegativeNumber(data.neonatosMuertosEnNido, "neonatosMuertosEnNido")
      : Number(exhumacionActual.neonatos_muertos_en_nido || 0),

    evidencia_depredacion: evidenciaDepredacion,
    id_tipo_depredador: idTipoDepredador,

    cascarones_eclosionados: hasOwn(data, "cascaronesEclosionados")
      ? toNonNegativeNumber(
          data.cascaronesEclosionados,
          "cascaronesEclosionados",
        )
      : Number(exhumacionActual.cascarones_eclosionados || 0),

    observaciones: hasOwn(data, "observaciones")
      ? data.observaciones || null
      : exhumacionActual.observaciones || null,
  };
}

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

async function crearAlertaDepredacion(tx, nido, exhumacion) {
  if (!exhumacion.evidencia_depredacion) return;

  const tipoAlerta = await obtenerTipoAlertaPorNombre(
    "Evidencia de depredación",
  );

  if (!tipoAlerta) return;

  await tx.alertas.create({
    data: {
      id_tipo_alerta: tipoAlerta.id_tipo_alerta,
      id_corral: nido.sector_corral?.id_corral || null,
      id_nido: nido.id_nido,
      nivel: "critica",
      titulo: "Evidencia de depredación",
      mensaje: `Se registró evidencia de depredación en el nido ${nido.codigo_nido}.`,
      estado: "pendiente",
    },
  });
}

async function resolverAlertaNidoProximo(tx, idNido, idUsuario) {
  const tipoAlerta = await obtenerTipoAlertaPorNombre(
    "Nido próximo a eclosión",
  );

  if (!tipoAlerta) return;

  await tx.alertas.updateMany({
    where: {
      id_nido: idNido,
      id_tipo_alerta: tipoAlerta.id_tipo_alerta,
      estado: {
        in: ["pendiente", "en_proceso"],
      },
    },
    data: {
      estado: "resuelta",
      resuelta_por: Number(idUsuario),
      fecha_resolucion: new Date(),
    },
  });
}

async function validarNidoParaExhumacion(idNido, fechaHoraExhumacion) {
  const nido = await prisma.nido.findUnique({
    where: {
      id_nido: idNido,
    },
    include: {
      eclosion: true,
      exhumacion: true,
      estado_nido: true,
      sector_corral: {
        select: {
          id_corral: true,
        },
      },
    },
  });

  if (!nido) {
    throw createError("El nido seleccionado no existe", 404);
  }

  if (nido.exhumacion) {
    throw createError("Este nido ya tiene una exhumación registrada", 400);
  }

  if (!nido.eclosion) {
    throw createError(
      "No se puede registrar una exhumación porque el nido aún no tiene nacimiento registrado.",
      400,
    );
  }

  const estadoActual = normalizeText(nido.estado_nido?.nombre);

  if (estadoActual === "exhumado") {
    throw createError("Este nido ya se encuentra exhumado", 400);
  }

  const fechaExhumacion = validarFechaObligatoria(
    fechaHoraExhumacion,
    "La fecha y hora de exhumación",
  );

  const fechaEclosion = new Date(nido.eclosion.fecha_hora_eclosion);

  if (fechaExhumacion < fechaEclosion) {
    throw createError(
      "La fecha de exhumación no puede ser menor que la fecha de eclosión.",
      400,
    );
  }

  return {
    nido,
    fechaExhumacion,
  };
}

async function crearExhumacion(data, usuarioAutenticado) {
  const idNido = toNumber(data.idNido, "idNido");

  const realizadoPor =
    usuarioAutenticado?.id_usuario ||
    usuarioAutenticado?.id ||
    data.realizadoPor;

  if (!realizadoPor) {
    throw createError(
      "No se pudo identificar el usuario que realiza la exhumación",
      401,
    );
  }

  const { nido, fechaExhumacion } = await validarNidoParaExhumacion(
    idNido,
    data.fechaHoraExhumacion,
  );

  const estadoExhumado = await obtenerEstadoNidoPorNombre("Exhumado");

  if (!estadoExhumado) {
    throw createError(
      'No existe el estado de nido "Exhumado" en catálogos',
      500,
    );
  }

  const evidenciaDepredacion = Boolean(data.evidenciaDepredacion);

  if (evidenciaDepredacion && !data.idTipoDepredador) {
    throw createError("Debe seleccionar el tipo de depredador");
  }

  const payload = {
    id_nido: idNido,
    realizado_por: Number(realizadoPor),
    fecha_hora_exhumacion: fechaExhumacion,

    huevos_sin_embrion: toNonNegativeNumber(
      data.huevosSinEmbrion,
      "huevosSinEmbrion",
    ),
    embriones_muertos: toNonNegativeNumber(
      data.embrionesMuertos,
      "embrionesMuertos",
    ),
    huevos_no_eclosionados: toNonNegativeNumber(
      data.huevosNoEclosionados,
      "huevosNoEclosionados",
    ),
    neonatos_muertos_en_nido: toNonNegativeNumber(
      data.neonatosMuertosEnNido,
      "neonatosMuertosEnNido",
    ),
    evidencia_depredacion: evidenciaDepredacion,
    id_tipo_depredador: evidenciaDepredacion
      ? Number(data.idTipoDepredador)
      : null,
    cascarones_eclosionados: toNonNegativeNumber(
      data.cascaronesEclosionados,
      "cascaronesEclosionados",
    ),
    observaciones: data.observaciones || null,
  };

  const exhumacionCreada = await prisma.$transaction(async (tx) => {
    const nuevaExhumacion = await tx.exhumacion.create({
      data: payload,
    });

    await tx.nido.update({
      where: {
        id_nido: idNido,
      },
      data: {
        id_estado_nido: estadoExhumado.id_estado_nido,
      },
    });

    await resolverAlertaNidoProximo(tx, idNido, realizadoPor);

    await crearAlertaDepredacion(tx, nido, nuevaExhumacion);

    return nuevaExhumacion;
  });

  return obtenerExhumacionPorId(exhumacionCreada.id_exhumacion);
}

async function actualizarExhumacion(id, data) {
  validarCamposPermitidosActualizacion(data);

  const idExhumacion = toNumber(id, "idExhumacion");

  const exhumacionActual = await prisma.exhumacion.findUnique({
    where: {
      id_exhumacion: idExhumacion,
    },
    include: {
      nido: {
        include: {
          eclosion: true,
        },
      },
    },
  });

  if (!exhumacionActual) {
    throw createError("No se encontró la exhumación solicitada", 404);
  }

  const payload = buildPayloadActualizacionExhumacion(data, exhumacionActual);

  if (
    exhumacionActual.nido?.eclosion?.fecha_hora_eclosion &&
    payload.fecha_hora_exhumacion <
      new Date(exhumacionActual.nido.eclosion.fecha_hora_eclosion)
  ) {
    throw createError(
      "La fecha de exhumación no puede ser menor que la fecha de eclosión.",
      400,
    );
  }

  await prisma.exhumacion.update({
    where: {
      id_exhumacion: idExhumacion,
    },
    data: payload,
  });

  return obtenerExhumacionPorId(idExhumacion);
}

async function eliminarExhumacion() {
  throw createError(
    "No se pueden eliminar exhumaciones porque forman parte del historial del sistema. Usa la edición controlada para corregir datos operativos.",
    405,
  );
}

module.exports = {
  obtenerExhumaciones,
  obtenerResumenExhumaciones,
  obtenerExhumacionPorId,
  crearExhumacion,
  actualizarExhumacion,
  eliminarExhumacion,
};
