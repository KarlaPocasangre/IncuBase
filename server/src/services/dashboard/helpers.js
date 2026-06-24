const { formatDistanceToNowStrict } = require("date-fns");
const { es } = require("date-fns/locale");

const DIAS_ECLOSION_ESTIMADA = 45;
const DIAS_PROXIMIDAD_ECLOSION = 5;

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

function formatNivelLabel(nivel) {
  const labels = {
    baja: "Baja",
    media: "Media",
    alta: "Alta",
    critica: "Crítica",
    crítica: "Crítica",
  };

  return labels[normalizeText(nivel)] || nivel || "Sin nivel";
}

function formatEstadoAlertaLabel(estado) {
  const labels = {
    pendiente: "Pendiente",
    en_proceso: "En proceso",
    resuelta: "Resuelta",
    cancelada: "Cancelada",
  };

  return labels[normalizeText(estado)] || estado || "Sin estado";
}

function calcularPromedio(numeros) {
  if (!numeros.length) return 0;

  const total = numeros.reduce((acc, numero) => acc + Number(numero || 0), 0);

  return Number((total / numeros.length).toFixed(1));
}


/*
  Para técnico:
  Activo = todavía necesita monitoreo operativo.
  No cuenta eclosionado, exhumado ni anulado.
*/
function nidoEstaActivo(nido) {
  const estado = normalizeText(nido.estado_nido?.nombre);

  return !["eclosionado", "exhumado", "anulado"].includes(estado);
}

/*
  Para próximos a eclosión y temperaturas pendientes.
*/
function nidoPendienteEclosion(nido) {
  const estado = normalizeText(nido.estado_nido?.nombre);

  return !["eclosionado", "exhumado", "anulado"].includes(estado);
}

/*
  Para ocupación de corrales:
  Un nido eclosionado todavía puede ocupar sector hasta ser exhumado.
*/
function nidoOcupaSector(nido) {
  const estado = normalizeText(nido.estado_nido?.nombre);

  return !["exhumado", "anulado"].includes(estado);
}

function getTiempoRelativo(fecha) {
  if (!fecha) return "Sin fecha";

  return `Hace ${formatDistanceToNowStrict(new Date(fecha), {
    locale: es,
    addSuffix: false,
  })}`;
}

function getNivelAlerta(nivel) {
  const nivelNormalizado = normalizeText(nivel);

  if (nivelNormalizado === "alta" || nivelNormalizado === "critica") {
    return {
      level: "Alta",
      color: "bg-red-100 text-red-700 border-red-200",
      dot: "bg-red-500",
    };
  }

  if (nivelNormalizado === "media" || nivelNormalizado === "moderada") {
    return {
      level: "Media",
      color: "bg-amber-100 text-amber-700 border-amber-200",
      dot: "bg-amber-500",
    };
  }

  return {
    level: "Baja",
    color: "bg-emerald-100 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  };
}

module.exports = {
  DIAS_ECLOSION_ESTIMADA,
  DIAS_PROXIMIDAD_ECLOSION,
  serializeBigInt,
  normalizeText,
  formatNivelLabel,
  formatEstadoAlertaLabel,
  calcularPromedio,
  nidoEstaActivo,
  nidoPendienteEclosion,
  nidoOcupaSector,
  getTiempoRelativo,
  getNivelAlerta,
};