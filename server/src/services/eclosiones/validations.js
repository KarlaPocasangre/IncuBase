const {
  createError,
  hasOwn,
  toNumber,
  toOptionalText,
} = require("./helpers");

function toDate(value, fieldName) {
  if (!value) {
    throw createError(`El campo ${fieldName} es obligatorio`);
  }

  const dateValue = new Date(value);

  if (Number.isNaN(dateValue.getTime())) {
    throw createError(`El campo ${fieldName} debe ser una fecha válida`);
  }

  return dateValue;
}

function toOptionalDate(value, fieldName) {
  if (!value) return null;

  const dateValue = new Date(value);

  if (Number.isNaN(dateValue.getTime())) {
    throw createError(`El campo ${fieldName} debe ser una fecha válida`);
  }

  return dateValue;
}

function validateNotFuture(dateValue, fieldName) {
  const now = new Date();

  if (dateValue && dateValue.getTime() > now.getTime()) {
    throw createError(`La ${fieldName} no puede ser una fecha futura`);
  }
}

function toNonNegativeInteger(value, fieldName) {
  const numberValue = Number(value ?? 0);

  if (Number.isNaN(numberValue)) {
    throw createError(`El campo ${fieldName} debe ser numérico`);
  }

  if (!Number.isInteger(numberValue)) {
    throw createError(`El campo ${fieldName} debe ser un número entero`);
  }

  if (numberValue < 0) {
    throw createError(`El campo ${fieldName} no puede ser negativo`);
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

function validarCamposPermitidosActualizacion(data) {
  const camposPermitidos = [
    "fechaHoraEclosion",
    "neonatosVivosFueraArena",
    "neonatosMuertosFueraArena",
    "neonatosVivosDentroArena",
    "neonatosMuertosDentroArena",
    "fechaHoraLiberacion",
    "idCondicionMarea",
    "responsableLiberacion",
    "observaciones",
  ];

  if (hasOwn(data, "idNido") || hasOwn(data, "id_nido")) {
    throw createError(
      "No se puede cambiar el nido asociado a una eclosión registrada.",
      400,
    );
  }

  const camposNoPermitidos = Object.keys(data).filter(
    (campo) => !camposPermitidos.includes(campo),
  );

  if (camposNoPermitidos.length > 0) {
    throw createError(
      `Solo se pueden editar datos operativos de la eclosión. Campos no permitidos: ${camposNoPermitidos.join(
        ", ",
      )}.`,
      400,
    );
  }
}

function buildEclosionPayload(data, eclosionActual = null) {
  const fechaHoraEclosion = hasOwn(data, "fechaHoraEclosion")
    ? toDate(data.fechaHoraEclosion, "fechaHoraEclosion")
    : eclosionActual?.fecha_hora_eclosion;

  if (!fechaHoraEclosion) {
    throw createError("La fecha y hora de eclosión es obligatoria");
  }

  const fechaHoraLiberacion = hasOwn(data, "fechaHoraLiberacion")
    ? toOptionalDate(data.fechaHoraLiberacion, "fechaHoraLiberacion")
    : eclosionActual?.fecha_hora_liberacion || null;

  validateNotFuture(fechaHoraEclosion, "fecha de eclosión");

  if (
    fechaHoraLiberacion &&
    fechaHoraEclosion.getTime() > fechaHoraLiberacion.getTime()
  ) {
    throw createError(
      "La fecha de eclosión no puede ser mayor que la fecha de liberación",
    );
  }

  const responsableLiberacion = hasOwn(data, "responsableLiberacion")
    ? toOptionalText(data.responsableLiberacion)
    : eclosionActual?.responsable_liberacion || null;

  if (fechaHoraLiberacion && !responsableLiberacion) {
    throw createError(
      "Debe indicar el responsable de liberación cuando existe fecha de liberación",
    );
  }

  if (!fechaHoraLiberacion && responsableLiberacion) {
    throw createError(
      "Debe indicar la fecha de liberación cuando existe responsable de liberación",
    );
  }

  const observaciones = hasOwn(data, "observaciones")
    ? toOptionalText(data.observaciones)
    : eclosionActual?.observaciones || null;

  if (observaciones && observaciones.length > 1000) {
    throw createError("Las observaciones no pueden superar los 1000 caracteres");
  }

  const payload = {
    fecha_hora_eclosion: fechaHoraEclosion,

    neonatos_vivos_fuera_arena: hasOwn(data, "neonatosVivosFueraArena")
      ? toNonNegativeInteger(
          data.neonatosVivosFueraArena,
          "neonatos vivos fuera de la arena",
        )
      : Number(eclosionActual?.neonatos_vivos_fuera_arena || 0),

    neonatos_muertos_fuera_arena: hasOwn(data, "neonatosMuertosFueraArena")
      ? toNonNegativeInteger(
          data.neonatosMuertosFueraArena,
          "neonatos muertos fuera de la arena",
        )
      : Number(eclosionActual?.neonatos_muertos_fuera_arena || 0),

    neonatos_vivos_dentro_arena: hasOwn(data, "neonatosVivosDentroArena")
      ? toNonNegativeInteger(
          data.neonatosVivosDentroArena,
          "neonatos vivos dentro de la arena",
        )
      : Number(eclosionActual?.neonatos_vivos_dentro_arena || 0),

    neonatos_muertos_dentro_arena: hasOwn(data, "neonatosMuertosDentroArena")
      ? toNonNegativeInteger(
          data.neonatosMuertosDentroArena,
          "neonatos muertos dentro de la arena",
        )
      : Number(eclosionActual?.neonatos_muertos_dentro_arena || 0),

    fecha_hora_liberacion: fechaHoraLiberacion,

    id_condicion_marea: hasOwn(data, "idCondicionMarea")
      ? toNumber(data.idCondicionMarea, "idCondicionMarea")
      : Number(eclosionActual?.id_condicion_marea),

    responsable_liberacion: responsableLiberacion,
    observaciones,
  };

  const totalNeonatos = getTotalNeonatos(payload);

  if (totalNeonatos <= 0) {
    throw createError("Debe registrar al menos un neonato vivo o muerto");
  }

  return payload;
}

function validarCoherenciaConNido(payload, nido) {
  if (!nido) {
    throw createError("El nido asociado a la eclosión no existe");
  }

  const totalNeonatos = getTotalNeonatos(payload);
  const cantidadHuevos = Number(nido.cantidad_huevos || 0);

  if (cantidadHuevos > 0 && totalNeonatos !== cantidadHuevos) {
    throw createError(
      `El total de neonatos (${totalNeonatos}) debe ser igual a la cantidad de huevos del nido (${cantidadHuevos})`,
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
    throw createError(
      "La fecha de eclosión no puede ser anterior a la fecha de siembra o desove del nido",
    );
  }
}

module.exports = {
  toDate,
  toOptionalDate,
  validateNotFuture,
  toNonNegativeInteger,
  getTotalNeonatos,
  validarCamposPermitidosActualizacion,
  buildEclosionPayload,
  validarCoherenciaConNido,
};