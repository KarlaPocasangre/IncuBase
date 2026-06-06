const ESTADOS_ALERTA = ["pendiente", "en_proceso", "resuelta", "cancelada"];
const NIVELES_ALERTA = ["baja", "media", "alta", "critica"];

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

function validarEstado(estado) {
  if (!ESTADOS_ALERTA.includes(estado)) {
    throw new Error("El estado de la alerta no es válido");
  }
}

function validarNivel(nivel) {
  if (!NIVELES_ALERTA.includes(nivel)) {
    throw new Error("El nivel de la alerta no es válido");
  }
}

module.exports = {
  ESTADOS_ALERTA,
  NIVELES_ALERTA,
  serializeBigInt,
  toNumber,
  validarEstado,
  validarNivel,
};