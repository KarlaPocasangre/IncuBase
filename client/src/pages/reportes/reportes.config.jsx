import { BarChart3, Fence, Egg, Shell, Activity } from "lucide-react";

export const reporteRoles = {
  admin: "Administrador",
  tecnico: "Técnico",
};

export const corralesOptions = [
  "Todos",
  "Corral A-03",
  "Corral B-05",
  "Corral C-01",
];

export const especiesOptions = ["Todas", "Golfina", "Carey", "Baula", "Prieta"];

export const reportTypes = [
  {
    id: "corrales",
    title: "Reporte de Corrales",
    description: "Estado, ocupación y nidos por corral.",
    icon: Fence,
    color: "text-[#0F6B3D]",
    bgColor: "bg-[#E9F5F1]",
    roles: ["admin", "tecnico"],
  },
  {
    id: "eclosion",
    title: "Reporte de Eclosión",
    description: "Porcentaje de eclosión y neonatos liberados.",
    icon: Shell,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    roles: ["admin"],
  },
  {
    id: "consolidado",
    title: "Reporte Estadístico",
    description: "Resumen estadístico general del sistema.",
    icon: BarChart3,
    color: "text-red-600",
    bgColor: "bg-red-50",
    roles: ["admin"],
  },
];

export const generalSummary = [
  {
    title: "Nidos registrados",
    value: 128,
    description: "Temporada actual",
    icon: Egg,
    iconColor: "text-[#0F6B3D]",
    bgColor: "bg-[#E9F5F1]",
  },
  {
    title: "Tasa de eclosión",
    value: "84%",
    description: "Promedio general",
    icon: Activity,
    iconColor: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    title: "Corrales activos",
    value: 6,
    description: "En funcionamiento",
    icon: Fence,
    iconColor: "text-emerald-600",
    bgColor: "bg-emerald-50",
  },
  {
    title: "Alertas generadas",
    value: 14,
    description: "Durante el periodo",
    icon: BarChart3,
    iconColor: "text-orange-600",
    bgColor: "bg-orange-50",
  },
];

export const reportsData = {
  corrales: {
    title: "Reporte de Corrales",
    subtitle: "Resumen de estado y ocupación de corrales.",
    columns: ["Corral", "Estado", "Tipo", "Nidos", "Ocupación", "Ubicación"],
    rows: [
      ["Corral A-03", "Activo", "Corral cerrado", "24", "80%", "Sector Norte"],
      [
        "Corral B-05",
        "Activo",
        "Corral abierto",
        "18",
        "95%",
        "Sector Central",
      ],
      [
        "Corral C-01",
        "Mantenimiento",
        "Corral cerrado",
        "0",
        "0%",
        "Sector Sur",
      ],
    ],
    indicators: [
      { label: "Total corrales", value: 3 },
      { label: "Activos", value: 2 },
      { label: "En mantenimiento", value: 1 },
    ],
  },

  eclosion: {
    title: "Reporte de Eclosión",
    subtitle: "Resultados de nacimientos y liberaciones.",
    columns: ["Nido", "Especie", "Vivos", "Muertos", "Liberados", "Tasa"],
    rows: [
      ["N-011", "Golfina", "87", "8", "87", "85%"],
      ["N-009", "Carey", "72", "5", "72", "88%"],
      ["N-006", "Golfina", "91", "4", "91", "91%"],
    ],
    indicators: [
      { label: "Nidos eclosionados", value: 39 },
      { label: "Neonatos vivos", value: 250 },
      { label: "Tasa promedio", value: "84%" },
    ],
  },

  consolidado: {
    title: "Reporte Estadístico",
    subtitle: "Resumen general para análisis de conservación.",
    columns: ["Indicador", "Valor", "Periodo", "Tendencia", "Observación"],
    rows: [
      [
        "Total de nidos",
        "128",
        "Temporada actual",
        "Alta",
        "Buen volumen de registros",
      ],
      [
        "Tasa de eclosión",
        "84%",
        "Temporada actual",
        "Estable",
        "Dentro del rango esperado",
      ],
      ["Alertas críticas", "2", "Último mes", "Baja", "Requiere seguimiento"],
    ],
    indicators: [
      { label: "Nidos totales", value: 128 },
      { label: "Huevos registrados", value: 1148 },
      { label: "Éxito reproductivo", value: "84%" },
    ],
  },
};

export const getReportById = (id) => {
  return reportsData[id] || reportsData.corrales;
};
