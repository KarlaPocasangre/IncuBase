import {
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  FileSearch,
  Pencil,
  Plus,
  Skull,
  Turtle,
} from "lucide-react";

import NacimientoFormModal from "../../components/nacimientos/NacimientoFormModal";
import NacimientoDetailModal from "../../components/nacimientos/NacimientoDetailModal";

export const nacimientosConfig = {
  pageTitle: "Eclosión",
  pageSubtitle: "Gestión de Nacimientos",

  cardTitle: "Gestión de Nacimientos",
  cardDescription:
    "Administra los nacimientos registrados sin alterar el nido asociado",
  cardIcon: Turtle,
  cardIconColor: "text-[#0F7A4F]",

  buttonText: "Registrar Nacimiento",
  buttonIcon: Plus,
  buttonRedirectTo: "/nacimientos",

  FormModal: NacimientoFormModal,
  DetailModal: NacimientoDetailModal,

  searchPlaceholder: "Buscar por código de nido, marea o responsable...",

  searchKeys: [
    "nido",
    "marea",
    "fechaEclosion",
    "responsable",
    "responsableLiberacion",
  ],

  defaultSort: {
    key: "nido",
    direction: "asc",
    type: "text",
  },

  stats: [
    {
      title: "Eclosiones",
      value: 0,
      icon: Turtle,
      iconColor: "text-[#7BB9A0]",
    },
    {
      title: "Neonatos Vivos",
      value: 0,
      icon: Turtle,
      iconColor: "text-[#7BB9A0]",
    },
    {
      title: "Neonatos muertos",
      value: 0,
      icon: Skull,
      iconColor: "text-[#7BB9A0]",
    },
    {
      title: "Tasa de supervivencia",
      value: "0%",
      icon: ChartNoAxesColumnIncreasing,
      iconColor: "text-[#7BB9A0]",
    },
  ],

  filters: [
    {
      type: "date",
      key: "fechaEclosion",
      label: "Rango de fecha",
      icon: CalendarDays,
    },
    {
      type: "select",
      key: "marea",
      label: "Todas las mareas",
      options: [],
    },
    {
      type: "select",
      key: "responsable",
      label: "Todos los responsables",
      options: [],
    },
  ],

  columns: [
    {
      key: "nido",
      header: "Nido",
      sortable: true,
      sortType: "text",
      defaultSortDirection: "asc",
    },
    {
      key: "vivos",
      header: "Vivos",
      sortable: true,
      sortType: "number",
      defaultSortDirection: "desc",
    },
    {
      key: "muertos",
      header: "Muertos",
      sortable: true,
      sortType: "number",
      defaultSortDirection: "desc",
    },
    {
      key: "marea",
      header: "Marea",
    },
    {
      key: "fechaEclosion",
      header: "Fecha de Eclosión",
      sortable: true,
      sortType: "date",
      defaultSortDirection: "asc",
    },
    {
      key: "responsableLiberacion",
      header: "Responsable",
    },
    {
      key: "acciones",
      header: "Acciones",
    },
  ],

  actions: [
    {
      key: "edit",
      label: "Editar datos operativos",
      icon: Pencil,
      color: "text-[#E6A11D]",
      hover: "hover:bg-orange-50",
    },
    {
      key: "detail",
      label: "Ver detalle",
      icon: FileSearch,
      color: "text-blue-400",
      hover: "hover:bg-blue-50",
    },
  ],

  emptyTitle: "No hay nacimientos registrados",
  emptyDescription:
    "Registra un nacimiento para visualizar la información de eclosión.",

  data: [],
};
