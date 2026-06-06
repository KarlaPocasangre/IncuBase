const prisma = require("../../config/prisma");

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

module.exports = {
  serializeBigInt,
  normalizeText,
  createError,
  hasOwn,
  toNumber,
  obtenerEstadoNidoPorNombre,
  obtenerTipoAlertaPorNombre,
};