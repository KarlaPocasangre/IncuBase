import { format, formatDistanceToNow, isYesterday } from "date-fns";
import { es } from "date-fns/locale";

export function formatTiempoRelativo(fecha) {
  if (!fecha) return "Sin fecha";

  const fechaObj = new Date(fecha);

  if (Number.isNaN(fechaObj.getTime())) {
    return "Fecha inválida";
  }

  if (isYesterday(fechaObj)) {
    return "Ayer";
  }

  return formatDistanceToNow(fechaObj, {
    addSuffix: true,
    locale: es,
  });
}

export function formatFechaCompleta(fecha) {
  if (!fecha) return "Sin fecha";

  const fechaObj = new Date(fecha);

  if (Number.isNaN(fechaObj.getTime())) {
    return "Fecha inválida";
  }

  return format(fechaObj, "dd/MM/yyyy hh:mm a", {
    locale: es,
  });
}
