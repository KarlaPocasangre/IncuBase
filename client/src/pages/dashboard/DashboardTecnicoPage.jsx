import {
  AlertTriangle,
  Bell,
  CalendarClock,
  ClipboardPlus,
  Egg,
  Skull,
  Thermometer,
  ThermometerSun,
  Turtle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import DashboardMetricCard from "../../components/dashboard/DashboardMetricCard.jsx";
import QuickActionCard from "../../components/dashboard/QuickActionCard.jsx";
import AlertCard from "../../components/dashboard/AlertCard.jsx";
import SectionHeader from "../../components/dashboard/SectionHeader.jsx";
import TurtleSpeciesCard from "../../components/dashboard/TurtleSpeciesCard.jsx";

import { obtenerDashboardTecnico } from "../../services/dashboard.service";

// Imágenes
import careyImg from "../../assets/baula.jpg";
import baulaImg from "../../assets/carey.webp";
import golfinaImg from "../../assets/golfina.png";
import prietaImg from "../../assets/prieta.jpg";

const speciesAssets = {
  carey: {
    image: careyImg,
    status: "Peligro crítico",
    statusClassName: "border-red-300 bg-red-100 text-red-700",
  },
  baula: {
    image: baulaImg,
    status: "Vulnerable",
    statusClassName: "border-emerald-300 bg-emerald-100 text-emerald-700",
  },
  golfina: {
    image: golfinaImg,
    status: "Vulnerable",
    statusClassName: "border-emerald-300 bg-emerald-100 text-emerald-700",
  },
  prieta: {
    image: prietaImg,
    status: "En peligro",
    statusClassName: "border-amber-300 bg-amber-100 text-amber-700",
  },
};

const quickActions = [
  {
    title: "Registrar Nido",
    description: "Nuevo registro de nido",
    icon: ClipboardPlus,
    path: "/registro-nidos",
    className: "bg-[#006C3A] text-white hover:bg-[#00582F]",
    iconBg: "bg-white/20",
  },
  {
    title: "Monitoreo Temp.",
    description: "Registrar temperaturas",
    icon: Thermometer,
    path: "/temperatura",
    className: "bg-[#1F7EA0] text-white hover:bg-[#176984]",
    iconBg: "bg-white/20",
  },
  {
    title: "Registrar Nacimiento",
    description: "Registrar eclosión",
    icon: Turtle,
    path: "/nacimientos",
    className: "bg-white text-[#163832] hover:bg-[#F4F8F6]",
    iconBg: "bg-[#EAF2EF]",
  },
  {
    title: "Registrar Exhumación",
    description: "Nuevo registro de exhumación",
    icon: Skull,
    path: "/exhumacion",
    className: "bg-white text-[#163832] hover:bg-[#F4F8F6]",
    iconBg: "bg-[#EAF2EF]",
  },
];

const initialDashboardData = {
  resumen: {
    nidosActivos: 0,
    proximosEclosion: 0,
    alertasPendientes: 0,
    tempPendientes: 0,
  },
  especies: [],
  alertas: [],
};

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function formatNumber(value, digits = 2) {
  return String(Number(value || 0)).padStart(digits, "0");
}

function unwrapDashboardData(response) {
  return (
    response?.dashboard ||
    response?.data?.dashboard ||
    response?.data?.data?.dashboard ||
    response?.data?.data ||
    response?.data ||
    response ||
    initialDashboardData
  );
}

function getSpeciesAsset(name) {
  const key = normalizeText(name);

  return (
    speciesAssets[key] || {
      image: golfinaImg,
      status: "En monitoreo",
      statusClassName: "border-emerald-300 bg-emerald-100 text-emerald-700",
    }
  );
}

function mapSpecies(especie) {
  const asset = getSpeciesAsset(especie.name);

  return {
    ...especie,
    image: asset.image,
    status: asset.status,
    statusClassName: asset.statusClassName,
    activeNests: formatNumber(especie.activeNests),
    eggs: Number(especie.eggs || 0).toLocaleString("es-SV"),
  };
}

function getAlertIcon(alerta) {
  const title = normalizeText(alerta.title);
  const tipo = normalizeText(alerta.tipo);

  if (title.includes("temperatura") || tipo.includes("temperatura")) {
    return ThermometerSun;
  }

  if (
    title.includes("eclosion") ||
    title.includes("eclosión") ||
    title.includes("nido")
  ) {
    return CalendarClock;
  }

  if (title.includes("capacidad") || title.includes("corral")) {
    return AlertTriangle;
  }

  return Bell;
}

function mapAlert(alerta) {
  return {
    ...alerta,
    icon: getAlertIcon(alerta),
  };
}

function DashboardTecnicoPage() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(initialDashboardData);
  const [loading, setLoading] = useState(true);

  const cargarDashboard = async () => {
    try {
      setLoading(true);

      const response = await obtenerDashboardTecnico();
      const dashboard = unwrapDashboardData(response);

      console.log("Dashboard técnico recibido:", dashboard);
      console.log("Resumen recibido:", dashboard?.resumen);
      console.log("Especies recibidas:", dashboard?.especies);
      console.log("Alertas recibidas:", dashboard?.alertas);

      const especies =
        dashboard?.especies ||
        dashboard?.especiesMonitoreo ||
        dashboard?.resultadosPorEspecie ||
        dashboard?.resumen?.especies ||
        [];

      const alertas =
        dashboard?.alertas ||
        dashboard?.alertasPendientes ||
        dashboard?.alertasRecientes ||
        dashboard?.resumen?.alertas ||
        [];

      setDashboardData({
        resumen: {
          nidosActivos: Number(
            dashboard?.resumen?.nidosActivos ||
              dashboard?.resumen?.nidosRegistrados ||
              dashboard?.resumen?.totalNidos ||
              0,
          ),
          proximosEclosion: Number(
            dashboard?.resumen?.proximosEclosion ||
              dashboard?.resumen?.proximosAEclosion ||
              0,
          ),
          alertasPendientes: Number(
            dashboard?.resumen?.alertasPendientes ||
              dashboard?.resumen?.alertasCriticas ||
              dashboard?.resumen?.totalAlertasPendientes ||
              0,
          ),
          tempPendientes: Number(
            dashboard?.resumen?.tempPendientes ||
              dashboard?.resumen?.temperaturasPendientes ||
              0,
          ),
        },
        especies: Array.isArray(especies) ? especies : [],
        alertas: Array.isArray(alertas) ? alertas : [],
      });
    } catch (error) {
      console.error("Error al cargar dashboard técnico:", error);
      setDashboardData(initialDashboardData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDashboard();
  }, []);

  const summaryCards = useMemo(() => {
    return [
      {
        title: "Nidos activos",
        value: loading ? "--" : String(dashboardData.resumen.nidosActivos),
        description: "Nidos en incubación",
        icon: Egg,
        accent: "border-l-[#006C3A]",
        iconBg: "bg-[#E5F4EC]",
        iconColor: "text-[#006C3A]",
      },
      {
        title: "Próximos a eclosión",
        value: loading
          ? "--"
          : formatNumber(dashboardData.resumen.proximosEclosion),
        description: "En los próximos 5 días",
        icon: CalendarClock,
        accent: "border-l-[#0B7A8F]",
        iconBg: "bg-[#E4F4F7]",
        iconColor: "text-[#0B7A8F]",
      },
      {
        title: "Alertas pendientes",
        value: loading
          ? "--"
          : formatNumber(dashboardData.resumen.alertasPendientes),
        description: "Requieren atención",
        icon: Bell,
        accent: "border-l-[#D97706]",
        iconBg: "bg-[#FFF4E5]",
        iconColor: "text-[#D97706]",
      },
      {
        title: "Temp. pendientes",
        value: loading
          ? "--"
          : formatNumber(dashboardData.resumen.tempPendientes),
        description: "Sectores por monitorear",
        icon: ThermometerSun,
        accent: "border-l-[#B91C1C]",
        iconBg: "bg-[#FDECEC]",
        iconColor: "text-[#B91C1C]",
      },
    ];
  }, [dashboardData.resumen, loading]);

  const turtleSpecies = useMemo(() => {
    return dashboardData.especies.map(mapSpecies);
  }, [dashboardData.especies]);

  const alerts = useMemo(() => {
    return dashboardData.alertas.map(mapAlert);
  }, [dashboardData.alertas]);

  return (
    <section className="space-y-7">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <DashboardMetricCard key={card.title} {...card} />
        ))}
      </div>

      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <SectionHeader
            title="Especies en Monitoreo"
            description="Resumen de especies registradas que tienen nidos activos actualmente en el sistema."
          />

          <span className="rounded-full border border-[#B7D7CC] bg-[#EEF7F3] px-3 py-1 text-xs font-semibold text-[#006C3A]">
            {turtleSpecies.length} especies activas
          </span>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#D6E1DE] bg-white p-6 text-sm text-gray-500 shadow-sm">
            Cargando especies en monitoreo...
          </div>
        ) : turtleSpecies.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {turtleSpecies.map((species) => (
              <TurtleSpeciesCard key={species.name} {...species} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#D6E1DE] bg-white p-6 text-sm text-gray-500 shadow-sm">
            No hay especies con nidos activos registradas actualmente.
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-dashed border-[#B7D7CC] bg-white/60 p-6">
        <div className="mb-5">
          <SectionHeader
            icon={ClipboardPlus}
            title="Acciones Rápidas"
            description="Accede directamente a los registros principales del sistema."
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => (
            <QuickActionCard
              key={action.title}
              {...action}
              onNavigate={navigate}
            />
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#D6E1DE] bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-start justify-between gap-4">
          <SectionHeader
            icon={Bell}
            iconColor="text-[#D97706]"
            title="Alertas Pendientes"
            description="Eventos que requieren revisión o atención del técnico."
          />

          <span className="rounded-full border border-[#B7D7CC] bg-[#EEF7F3] px-3 py-1 text-xs font-semibold text-[#006C3A]">
            {alerts.length} pendientes
          </span>
        </div>

        {loading ? (
          <div className="rounded-xl border border-[#D6E1DE] bg-[#F8FCFA] p-5 text-sm text-gray-500">
            Cargando alertas pendientes...
          </div>
        ) : alerts.length > 0 ? (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <AlertCard key={alert.id || alert.title} {...alert} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[#D6E1DE] bg-[#F8FCFA] p-5 text-sm text-gray-500">
            No hay alertas pendientes por revisar.
          </div>
        )}
      </section>
    </section>
  );
}

export default DashboardTecnicoPage;
