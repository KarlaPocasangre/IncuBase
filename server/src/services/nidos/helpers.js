const TOTAL_FILAS_CORRAL = 6;
const TOTAL_COLUMNAS_CORRAL = 8;

const serializeBigInt = (data) => {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? value.toString() : value,
    ),
  );
};

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const normalizeText = (value) => {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
};

const getNumeroFila = (fila) => {
  const filas = {
    A: 1,
    B: 2,
    C: 3,
    D: 4,
    E: 5,
    F: 6,
  };

  return filas[String(fila).toUpperCase()] || Number(fila);
};

const toNumber = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  return Number(value);
};

const esCasillaClara = (fila, columna) => {
  return (Number(fila) + Number(columna)) % 2 === 0;
};

const nidoEstaActivo = (nido) => {
  const estado = normalizeText(nido.estado_nido?.nombre);

  return estado !== "exhumado" && estado !== "anulado";
};

const getClavePosicion = (fila, columna) => {
  return `${Number(fila)}-${Number(columna)}`;
};

module.exports = {
  TOTAL_FILAS_CORRAL,
  TOTAL_COLUMNAS_CORRAL,
  serializeBigInt,
  createError,
  normalizeText,
  getNumeroFila,
  toNumber,
  esCasillaClara,
  nidoEstaActivo,
  getClavePosicion,
};