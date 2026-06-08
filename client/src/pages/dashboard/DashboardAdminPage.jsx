import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Bell,
  Bug,
  Egg,
  Fence,
  ThermometerSun,
} from "lucide-react";

import AdminSummaryBar from "../../components/dashboard/admin/AdminSummaryBar";
import AlertasNivelChart from "../../components/dashboard/admin/AlertasNivelChart";
import AdminActivityPanel from "../../components/dashboard/admin/AdminActivityPanel";
import NidosEstadoChart from "../../components/dashboard/admin/NidosEstadoChart";
import OcupacionCorralesChart from "../../components/dashboard/admin/OcupacionCorralesChart";
import ResultadosEspeciesChart from "../../components/dashboard/admin/ResultadosEspeciesChart";
import TemperaturaPromedioChart from "../../components/dashboard/admin/TemperaturaPromedioChart";
import TendenciaMensualChart from "../../components/dashboard/admin/TendenciaMensualChart";

import AlertCard from "../../components/dashboard/AlertCard";
import { obtenerDashboardAdmin } from "../../services/dashboard.service";
import { formatTiempoRelativo } from "../../utils/fecha.helpers";

const initialDashboard = {
  resumen: {
    nidosRegistrados: 0,
    tasaEclosion: 0,
    corralesActivos: 0,
    alertasCriticas: 0,
    usuariosActivos: 0,
  },
  nidosPorEstado: [],
  alertasPorNivel: [],
  alertasRecientes: [],
  actividadReciente: [],
  tendenciaMensual: [],
  ocupacionCorrales: [],
  resultadosPorEspecie: [],
  temperaturaPromedio: [],
};

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function getAlertaIcon(tipo = "") {
  const tipoNormalizado = normalizeText(tipo);

  if (tipoNormalizado.includes("temperatura")) return ThermometerSun;
  if (tipoNormalizado.includes("eclosion")) return Egg;
  if (tipoNormalizado.includes("corral")) return Fence;
  if (tipoNormalizado.includes("depredacion")) return AlertTriangle;

  return Bug;
}

function formatNivel(nivel) {
  const labels = {
    baja: "Baja",
    media: "Media",
    alta: "Alta",
    critica: "Crítica",
  };

  return labels[nivel] || "Sin nivel";
}

function getNivelColor(nivel) {
  const colors = {
    baja: "border-emerald-200 bg-emerald-50 text-emerald-700",
    media: "border-yellow-200 bg-yellow-50 text-yellow-700",
    alta: "border-red-200 bg-red-50 text-red-700",
    critica: "border-red-300 bg-red-100 text-red-800",
  };

  return colors[nivel] || "border-gray-200 bg-gray-50 text-gray-600";
}

function getNivelDot(nivel) {
  const dots = {
    baja: "bg-emerald-500",
    media: "bg-orange-400",
    alta: "bg-red-500",
    critica: "bg-red-600",
  };

  return dots[nivel] || "bg-gray-400";
}

function getAlertaDescription(alerta) {
  const corral = alerta.corral;
  const nido = alerta.nido;
  const tipo = alerta.tipo;

  if (corral && nido) return `${corral} · ${nido}`;
  if (corral) return corral;
  if (nido) return nido;
  if (tipo) return tipo;

  return alerta.mensaje || "Sin detalle";
}

function AdminRecentAlerts({ alertas = [], loading }) {
  const navigate = useNavigate();

  return (
    <section className="w-full overflow-hidden rounded-2xl border border-[#D8E5DF] bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-[#D8E5DF] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <Bell className="h-5 w-5 shrink-0 text-orange-500" />

            <h2 className="truncate text-base font-bold text-[#163832] sm:text-lg">
              Alertas recientes
            </h2>
          </div>

          <p className="mt-1 text-sm leading-5 text-gray-500">
            Últimos eventos que requieren seguimiento en el sistema.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/alertas")}
          className="w-full rounded-xl border border-[#D8E5DF] bg-white px-4 py-2 text-sm font-semibold text-[#163832] transition hover:border-[#0F6B3D] hover:bg-[#EFF8F5] hover:text-[#0F6B3D] sm:w-fit"
        >
          Ver todas
        </button>
      </div>

      <div className="space-y-3 p-4 sm:p-5">
        {loading ? (
          <div className="flex min-h-[160px] items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] px-4 text-center text-sm text-gray-500 sm:min-h-[180px]">
            Cargando alertas recientes...
          </div>
        ) : alertas.length > 0 ? (
          alertas.map((alerta) => {
            const tipoNombre = alerta.tipo || "";
            const Icon = getAlertaIcon(tipoNombre);

            return (
              <AlertCard
                key={alerta.id}
                title={alerta.titulo}
                description={getAlertaDescription(alerta)}
                level={alerta.nivelLabel || formatNivel(alerta.nivel)}
                time={formatTiempoRelativo(alerta.fecha)}
                color={getNivelColor(alerta.nivel)}
                dot={getNivelDot(alerta.nivel)}
                icon={Icon}
                onClick={() =>
                  navigate("/alertas", {
                    state: {
                      focusAlertaId: alerta.id,
                    },
                  })
                }
              />
            );
          })
        ) : (
          <div className="flex min-h-[160px] flex-col items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] px-4 text-center sm:min-h-[180px]">
            <Bell className="h-9 w-9 text-[#7BB9A0]" />

            <p className="mt-3 text-sm font-bold text-[#163832]">
              No hay alertas recientes
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Todo tranquilo por ahora.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function DashboardAdminPage() {
  const [dashboard, setDashboard] = useState(initialDashboard);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [errorDashboard, setErrorDashboard] = useState("");

  useEffect(() => {
    async function cargarDashboard() {
      try {
        setLoadingDashboard(true);
        setErrorDashboard("");

        const data = await obtenerDashboardAdmin();

        setDashboard({
          ...initialDashboard,
          ...data,
          resumen: {
            ...initialDashboard.resumen,
            ...(data?.resumen || {}),
          },
        });
      } catch (error) {
        console.error("Error cargando dashboard admin:", error);

        setDashboard(initialDashboard);
        setErrorDashboard(
          "No se pudieron cargar los datos del dashboard. Intenta nuevamente.",
        );
      } finally {
        setLoadingDashboard(false);
      }
    }

    cargarDashboard();
  }, []);

  return (
    <main className="min-h-full w-full overflow-x-hidden bg-[#EEF5F2] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto flex w-full max-w-[1500px] min-w-0 flex-col gap-4 sm:gap-5">
        {errorDashboard ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-5 text-red-700 sm:px-5 sm:py-4">
            {errorDashboard}
          </div>
        ) : null}

        <div className="min-w-0">
          <AdminSummaryBar
            resumen={dashboard.resumen}
            loading={loadingDashboard}
          />
        </div>

        <section className="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="min-w-0">
            <NidosEstadoChart
              data={dashboard.nidosPorEstado}
              loading={loadingDashboard}
            />
          </div>

          <div className="min-w-0">
            <AlertasNivelChart
              data={dashboard.alertasPorNivel}
              loading={loadingDashboard}
            />
          </div>
        </section>

        <section className="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-2">
          <div className="min-w-0">
            <TendenciaMensualChart
              data={dashboard.tendenciaMensual}
              loading={loadingDashboard}
            />
          </div>

          <div className="min-w-0">
            <OcupacionCorralesChart
              data={dashboard.ocupacionCorrales}
              loading={loadingDashboard}
            />
          </div>
        </section>

        <section className="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-2">
          <div className="min-w-0">
            <ResultadosEspeciesChart
              data={dashboard.resultadosPorEspecie}
              loading={loadingDashboard}
            />
          </div>

          <div className="min-w-0">
            <TemperaturaPromedioChart
              data={dashboard.temperaturaPromedio}
              loading={loadingDashboard}
            />
          </div>
        </section>

        <div className="min-w-0">
          <AdminRecentAlerts
            alertas={dashboard.alertasRecientes}
            loading={loadingDashboard}
          />
        </div>

        <div className="min-w-0">
          <AdminActivityPanel
            actividad={dashboard.actividadReciente}
            loading={loadingDashboard}
          />
        </div>
      </div>
    </main>
  );
}

export default DashboardAdminPage;
