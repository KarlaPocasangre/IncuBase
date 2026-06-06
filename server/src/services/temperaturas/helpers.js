const RANGO_NORMAL_MIN = 28;
const RANGO_NORMAL_MAX = 33;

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

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function calcularPromedioTemperatura(detalles = []) {
  if (!detalles.length) return 0;

  const total = detalles.reduce((sum, item) => {
    return sum + Number(item.temperatura || 0);
  }, 0);

  return total / detalles.length;
}

function getEstadoGeneralTemperatura(promedio) {
  if (!promedio || promedio <= 0) return "sin_datos";

  if (promedio < RANGO_NORMAL_MIN || promedio > RANGO_NORMAL_MAX) {
    return "fuera_rango";
  }

  return "normal";
}

function obtenerNivelPorPromedio(promedio) {
  if (promedio >= 35 || promedio <= 24) return "critica";
  if (promedio >= 33 || promedio <= 26) return "alta";
  if (promedio >= 32 || promedio <= 27) return "media";

  return null;
}

function getInicioFinDiaActual() {
  const inicio = new Date();
  inicio.setHours(0, 0, 0, 0);

  const fin = new Date();
  fin.setHours(23, 59, 59, 999);

  return { inicio, fin };
}

module.exports = {
  RANGO_NORMAL_MIN,
  RANGO_NORMAL_MAX,
  serializeBigInt,
  createError,
  normalizeText,
  calcularPromedioTemperatura,
  getEstadoGeneralTemperatura,
  obtenerNivelPorPromedio,
  getInicioFinDiaActual,
};