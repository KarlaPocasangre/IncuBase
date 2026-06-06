const prisma = require("../../config/prisma");

function serializeBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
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

function toOptionalText(value) {
  if (value === undefined || value === null) return null;

  const text = String(value).trim();

  return text.length > 0 ? text : null;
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

module.exports = {
  serializeBigInt,
  createError,
  hasOwn,
  toNumber,
  toOptionalText,
  obtenerEstadoNidoPorNombre,
};