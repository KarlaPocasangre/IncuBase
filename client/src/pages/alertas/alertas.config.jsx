import {
  Bell,
  CheckCircle2,
  Clock,
  Thermometer,
  Egg,
  TriangleAlert,
  Fence,
  AlertTriangle,
  Bug,
} from "lucide-react";

export const alertasStatsConfig = [
  {
    key: "pendientes",
    title: "Pendientes",
    description: "Alertas sin atender",
    icon: Bell,
    iconColor: "text-orange-500",
    bgColor: "bg-orange-50",
  },
  {
    key: "enProceso",
    title: "En proceso",
    description: "Alertas en revisión",
    icon: Clock,
    iconColor: "text-blue-500",
    bgColor: "bg-blue-50",
  },
  {
    key: "resueltas",
    title: "Resueltas",
    description: "Alertas atendidas",
    icon: CheckCircle2,
    iconColor: "text-emerald-600",
    bgColor: "bg-emerald-50",
  },
  {
    key: "criticas",
    title: "Críticas",
    description: "Requieren prioridad",
    icon: AlertTriangle,
    iconColor: "text-red-500",
    bgColor: "bg-red-50",
  },
];

export const estadoOptions = [
  { label: "Todos los estados", value: "todos" },
  { label: "Pendiente", value: "pendiente" },
  { label: "En proceso", value: "en_proceso" },
  { label: "Resuelta", value: "resuelta" },
  { label: "Cancelada", value: "cancelada" },
];

export const nivelOptions = [
  { label: "Todos los niveles", value: "todos" },
  { label: "Baja", value: "baja" },
  { label: "Media", value: "media" },
  { label: "Alta", value: "alta" },
  { label: "Crítica", value: "critica" },
];

export const getNivelStyles = (nivel) => {
  const styles = {
    baja: "bg-emerald-50 text-emerald-700 border-emerald-200",
    media: "bg-yellow-50 text-yellow-700 border-yellow-200",
    alta: "bg-red-50 text-red-700 border-red-200",
    critica: "bg-red-100 text-red-800 border-red-300",
  };

  return styles[nivel] || "bg-gray-50 text-gray-600 border-gray-200";
};

export const getEstadoStyles = (estado) => {
  const styles = {
    pendiente: "bg-orange-50 text-orange-700 border-orange-200",
    en_proceso: "bg-blue-50 text-blue-700 border-blue-200",
    resuelta: "bg-emerald-50 text-emerald-700 border-emerald-200",
    cancelada: "bg-gray-100 text-gray-600 border-gray-200",
  };

  return styles[estado] || "bg-gray-50 text-gray-600 border-gray-200";
};

export const formatEstado = (estado) => {
  const labels = {
    pendiente: "Pendiente",
    en_proceso: "En proceso",
    resuelta: "Resuelta",
    cancelada: "Cancelada",
  };

  return labels[estado] || "Sin estado";
};

export const formatNivel = (nivel) => {
  const labels = {
    baja: "Baja",
    media: "Media",
    alta: "Alta",
    critica: "Crítica",
  };

  return labels[nivel] || "Sin nivel";
};

export const getAlertaIcon = (tipo = "") => {
  const tipoNormalizado = tipo.toLowerCase();

  if (tipoNormalizado.includes("temperatura")) return Thermometer;

  if (
    tipoNormalizado.includes("eclosión") ||
    tipoNormalizado.includes("eclosion")
  ) {
    return Egg;
  }

  if (tipoNormalizado.includes("corral")) return Fence;

  if (
    tipoNormalizado.includes("depredación") ||
    tipoNormalizado.includes("depredacion")
  ) {
    return TriangleAlert;
  }

  return Bug;
};

export const getNivelDotColor = (nivel) => {
  const colors = {
    baja: "bg-emerald-500",
    media: "bg-orange-400",
    alta: "bg-red-500",
    critica: "bg-red-500",
  };

  return colors[nivel] || "bg-gray-400";
};
