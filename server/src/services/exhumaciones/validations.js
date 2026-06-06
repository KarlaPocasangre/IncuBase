const prisma = require("../../config/prisma");

const {
  createError,
  normalizeText,
  hasOwn,
  toNumber,
} = require("./helpers");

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

module.exports = {
  toNonNegativeNumber,
  validarFechaObligatoria,
  validarCamposPermitidosActualizacion,
  buildPayloadActualizacionExhumacion,
  validarNidoParaExhumacion,
};