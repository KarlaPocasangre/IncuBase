import {
  CalendarDays,
  ClockAlert,
  Egg,
  FileCheck,
  FileSearch,
  Plus,
  Timer,
  Pencil,
  XCircle,
} from "lucide-react";

import NidoFormModal from "../../components/nidos/NidoFormModal";
import NidoDetailModal from "../../components/nidos/NidoDetailModal";

const estadoStyles = {
  Registrado: "text-blue-500",
  "En incubación": "text-emerald-500",
  "Próximo a eclosión": "text-orange-500",
  Eclosionado: "text-purple-500",
  Exhumado: "text-slate-500",
  Anulado: "text-slate-400",
};

function isAnulado(row) {
  return row?.estado === "Anulado";
}

function mutedCell(value, row) {
  if (isAnulado(row)) {
    return <span className="text-slate-300 line-through">{value}</span>;
  }

  return value;
}

export const nidosConfig = {
  pageTitle: "Nidos",
  pageSubtitle: "Gestión de Nidos",

  cardTitle: "Gestión de Nidos",
  cardDescription:
    "Administra y consulta los nidos registrados en el sistema IncuBase",
  cardIcon: Egg,
  cardIconColor: "text-[#0F7A4F]",

  buttonText: "Agregar Nido",
  buttonIcon: Plus,
  buttonRedirectTo: "/registro-nidos",

  FormModal: NidoFormModal,
  DetailModal: NidoDetailModal,

  searchPlaceholder: "Buscar por código de nido, especie, corral o usuario...",

  searchKeys: [
    "codigo",
    "codigoNido",
    "especie",
    "ubicacion",
    "corral",
    "sector",
    "estado",
    "registradoPor",
  ],

  defaultSort: {
    key: "codigoNido",
    direction: "asc",
    type: "text",
  },

  stats: [
    {
      title: "Total de Nidos",
      value: 0,
      icon: Egg,
      iconColor: "text-[#7BB9A0]",
    },
    {
      title: "En incubación",
      value: 0,
      icon: Timer,
      iconColor: "text-[#0F6B3D]",
    },
    {
      title: "Próximos a eclosión",
      value: 0,
      icon: ClockAlert,
      iconColor: "text-orange-500",
    },
    {
      title: "Exhumados",
      value: 0,
      icon: FileCheck,
      iconColor: "text-slate-500",
    },
  ],

  filters: [
    {
      type: "date",
      key: "fechaSiembraRaw",
      label: "Rango de fecha",
      icon: CalendarDays,
    },
    {
      type: "select",
      key: "especie",
      label: "Especie",
      options: [],
    },
    {
      type: "select",
      key: "estado",
      label: "Estado",
      options: [],
    },
    {
      type: "select",
      key: "corral",
      label: "Corral",
      options: [],
    },
  ],

  columns: [
    {
      key: "codigoNido",
      header: "Código",
      sortable: true,
      sortType: "text",
      defaultSortDirection: "asc",
      render: mutedCell,
    },
    {
      key: "especie",
      header: "Especie",
      render: mutedCell,
    },
    {
      key: "ubicacion",
      header: "Corral / Sector",
      render: mutedCell,
    },
    {
      key: "cantidadHuevos",
      header: "Huevos",
      sortable: true,
      sortType: "number",
      defaultSortDirection: "asc",
      render: mutedCell,
    },
    {
      key: "estado",
      header: "Estado",
      render: (value) => (
        <span
          className={`inline-flex items-center gap-2 font-semibold ${
            estadoStyles[value] || "text-gray-500"
          }`}
        >
          <span className="h-2.5 w-2.5 rounded-full bg-current" />
          {value}
        </span>
      ),
    },
    {
      key: "fechaSiembra",
      header: "Fecha de siembra",
      sortable: true,
      sortType: "date",
      defaultSortDirection: "asc",
      render: mutedCell,
    },
    {
      key: "registradoPor",
      header: "Registrado por",
      render: mutedCell,
    },
    {
      key: "acciones",
      header: "Acciones",
    },
  ],

  actions: [
    {
      key: "edit",
      label: "Editar",
      icon: Pencil,
      color: "text-[#E6A11D]",
      hover: "hover:bg-orange-50",
      hiddenWhen: (nido) => nido.estado === "Anulado",
    },
    {
      key: "detail",
      label: "Ver detalle",
      icon: FileSearch,
      color: "text-blue-400",
      hover: "hover:bg-blue-50",
    },
    {
      key: "delete",
      label: "Anular",
      icon: XCircle,
      color: "text-red-400",
      hover: "hover:bg-red-50",
      hiddenWhen: (nido) => !nido.canAnular,
    },
  ],

  emptyTitle: "No hay nidos registrados",
  emptyDescription:
    "Agrega un nuevo nido para comenzar el seguimiento dentro del sistema.",

  data: [],
};
