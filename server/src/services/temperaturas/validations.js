const {
  createError,
  normalizeText,
} = require("./helpers");

const MAX_OBSERVACIONES_LENGTH = 500;
const MAX_MOTIVO_CORRECCION_LENGTH = 300;

const RANGO_TEMPERATURA_MIN = 0;
const RANGO_TEMPERATURA_MAX = 60;

function toBigInt(value, fieldName) {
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
}

function toPositiveNumber(value, fieldName) {
  if (value === null || value === undefined || value === "") {
    throw createError(`El campo ${fieldName} es obligatorio`);
  }

  const numberValue = Number(value);

  if (Number.isNaN(numberValue) || numberValue <= 0) {
    throw createError(`El campo ${fieldName} debe ser mayor a 0`);
  }

  return numberValue;
}

function validarTemperatura(value, index) {
  if (value === null || value === undefined || value === "") {
    throw createError(
      `La temperatura de la medición ${index + 1} es obligatoria`,
    );
  }

  const temperatura = Number(value);

  if (Number.isNaN(temperatura)) {
    throw createError(
      `La temperatura de la medición ${index + 1} debe ser numérica`,
    );
  }

  if (
    temperatura < RANGO_TEMPERATURA_MIN ||
    temperatura > RANGO_TEMPERATURA_MAX
  ) {
    throw createError(
      `La temperatura de la medición ${
        index + 1
      } debe estar entre ${RANGO_TEMPERATURA_MIN} y ${RANGO_TEMPERATURA_MAX} °C`,
    );
  }

  return temperatura;
}

function validarFechaMedicion(fechaHoraMedicion) {
  if (!fechaHoraMedicion) {
    throw createError("La fecha y hora de medición es obligatoria");
  }

  const fecha = new Date(fechaHoraMedicion);

  if (Number.isNaN(fecha.getTime())) {
    throw createError("La fecha y hora de medición no es válida");
  }

  const ahora = new Date();

  if (fecha > ahora) {
    throw createError("La fecha y hora de medición no puede ser futura");
  }

  return fecha;
}

function validarObservaciones(observaciones) {
  if (!observaciones) return null;

  const texto = String(observaciones).trim();

  if (texto.length > MAX_OBSERVACIONES_LENGTH) {
    throw createError(
      `Las observaciones no deben superar los ${MAX_OBSERVACIONES_LENGTH} caracteres`,
    );
  }

  return texto || null;
}

function validarMotivoCorreccion(motivoCorreccion) {
  if (!motivoCorreccion || !String(motivoCorreccion).trim()) {
    throw createError("El motivo de corrección es obligatorio");
  }

  const texto = String(motivoCorreccion).trim();

  if (texto.length > MAX_MOTIVO_CORRECCION_LENGTH) {
    throw createError(
      `El motivo de corrección no debe superar los ${MAX_MOTIVO_CORRECCION_LENGTH} caracteres`,
    );
  }

  return texto;
}

function validarOrdenesDuplicadas(mediciones) {
  const ordenes = mediciones.map((medicion, index) => {
    const orden = medicion.orden || medicion.ordenMedicion;

    if (!orden || !String(orden).trim()) {
      throw createError(`El orden de la medición ${index + 1} es obligatorio`);
    }

    return normalizeText(orden);
  });

  const ordenesUnicas = new Set(ordenes);

  if (ordenes.length !== ordenesUnicas.size) {
    throw createError("No puedes repetir el orden de medición");
  }
}

function validarMediciones(mediciones) {
  if (!Array.isArray(mediciones) || mediciones.length === 0) {
    throw createError("Debe agregar al menos una medición de temperatura");
  }

  validarOrdenesDuplicadas(mediciones);

  return mediciones.map((medicion, index) => {
    const profundidad =
      medicion.profundidadCm ?? medicion.profundidad_cm ?? medicion.profundidad;

    const orden = medicion.orden || medicion.ordenMedicion;

    return {
      profundidad_cm: toPositiveNumber(
        profundidad,
        `profundidad de la medición ${index + 1}`,
      ),
      temperatura: validarTemperatura(medicion.temperatura, index),
      orden_medicion: String(orden).trim(),
    };
  });
}

function validarIdsRegistrosGrupo(idsRegistros) {
  if (!Array.isArray(idsRegistros) || idsRegistros.length === 0) {
    throw createError("Debes enviar al menos un registro para actualizar");
  }

  const ids = idsRegistros.map((id, index) => {
    return toBigInt(id, `idsRegistros[${index}]`);
  });

  const idsUnicos = [...new Set(ids.map((id) => id.toString()))].map((id) =>
    BigInt(id),
  );

  if (idsUnicos.length !== ids.length) {
    throw createError("No puedes enviar registros duplicados en el grupo");
  }

  return idsUnicos;
}

function getIdUsuarioAutenticado(usuarioAutenticado) {
  const idUsuario = usuarioAutenticado?.id_usuario || usuarioAutenticado?.id;

  if (!idUsuario) {
    throw createError(
      "No se pudo identificar el usuario que registra la temperatura",
      401,
    );
  }

  return toBigInt(idUsuario, "idUsuario");
}

function getNombreUsuario(usuarioAutenticado) {
  if (!usuarioAutenticado) return "Usuario del sistema";

  const nombreCompleto = `${usuarioAutenticado.nombre || ""} ${
    usuarioAutenticado.apellido || ""
  }`.trim();

  return (
    nombreCompleto ||
    usuarioAutenticado.email ||
    usuarioAutenticado.nombre ||
    "Usuario del sistema"
  );
}

module.exports = {
  toBigInt,
  toPositiveNumber,
  validarFechaMedicion,
  validarObservaciones,
  validarMotivoCorreccion,
  validarMediciones,
  validarIdsRegistrosGrupo,
  getIdUsuarioAutenticado,
  getNombreUsuario,
};