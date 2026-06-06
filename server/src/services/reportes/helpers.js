const TOTAL_POSICIONES_CORRAL = 48;

const serializeBigInt = (data) => {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
};

const normalizeText = (value) => {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
};

const formatDate = (date) => {
  if (!date) return "Sin fecha";

  return new Date(date).toLocaleDateString("es-SV", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const getPeriodoLabel = (filtros = {}) => {
  const fechaInicio = filtros.fechaInicio ? formatDate(filtros.fechaInicio) : "";
  const fechaFin = filtros.fechaFin ? formatDate(filtros.fechaFin) : "";

  if (fechaInicio && fechaFin) return `${fechaInicio} al ${fechaFin}`;
  if (fechaInicio) return `Desde ${fechaInicio}`;
  if (fechaFin) return `Hasta ${fechaFin}`;

  return "Todos los registros";
};

const getRangoFechas = (filtros = {}, campo) => {
  const where = {};

  if (filtros.fechaInicio || filtros.fechaFin) {
    where[campo] = {};

    if (filtros.fechaInicio) where[campo].gte = new Date(filtros.fechaInicio);
    if (filtros.fechaFin) where[campo].lte = new Date(filtros.fechaFin);
  }

  return where;
};

const calcularPorcentaje = (valor, total) => {
  if (!total || total <= 0) return "0%";

  return `${Math.round((Number(valor) / Number(total)) * 100)}%`;
};

const nidoOcupaPosicion = (nido) => {
  const estado = normalizeText(nido.estado_nido?.nombre);
  return !["exhumado", "anulado"].includes(estado);
};

module.exports = {
  TOTAL_POSICIONES_CORRAL,
  serializeBigInt,
  normalizeText,
  formatDate,
  getPeriodoLabel,
  getRangoFechas,
  calcularPorcentaje,
  nidoOcupaPosicion,
};