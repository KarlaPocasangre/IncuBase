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
    critica: "bg-red-500",
  };

  return dots[nivel] || "bg-gray-400";
}

function getAlertaDescription(alerta) {
  const corral = alerta.corral?.codigo;
  const nido = alerta.nido?.codigo_nido;
  const tipo = alerta.tipo_alerta?.nombre;

  if (corral && nido) return `${corral} · ${nido}`;
  if (corral) return corral;
  if (nido) return nido;
  if (tipo) return tipo;

  return alerta.mensaje || "Sin detalle";
}

function DashboardSection({ title, description, children }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-[#163832]">{title}</h2>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>

      {children}
    </section>
  );
}

function AdminRecentAlerts({ alertas, loading }) {
  const navigate = useNavigate();

  return (
    <section className="rounded-2xl border border-[#D8E5DF] bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-[#D8E5DF] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-orange-500" />
            <h2 className="text-lg font-bold text-[#163832]">
              Alertas recientes
            </h2>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Últimos eventos que requieren seguimiento en el sistema.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/alertas")}
          className="w-fit rounded-xl border border-[#D8E5DF] bg-white px-4 py-2 text-sm font-semibold text-[#163832] transition hover:border-[#0F6B3D] hover:bg-[#EFF8F5] hover:text-[#0F6B3D]"
        >
          Ver todas
        </button>
      </div>

      <div className="space-y-3 p-5">
        {loading ? (
          <div className="flex min-h-[180px] items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] text-sm text-gray-500">
            Cargando alertas recientes...
          </div>
        ) : alertas.length > 0 ? (
          alertas.map((alerta) => {
            const tipoNombre = alerta.tipo_alerta?.nombre || "";
            const Icon = getAlertaIcon(tipoNombre);

            return (
              <AlertCard
                key={alerta.id_alerta}
                title={alerta.titulo}
                description={getAlertaDescription(alerta)}
                level={formatNivel(alerta.nivel)}
                time={formatTiempoRelativo(alerta.fecha_generacion)}
                color={getNivelColor(alerta.nivel)}
                dot={getNivelDot(alerta.nivel)}
                icon={Icon}
                onClick={() =>
                  navigate("/alertas", {
                    state: {
                      focusAlertaId: alerta.id_alerta,
                    },
                  })
                }
              />
            );
          })
        ) : (
          <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] text-center">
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
  const [dashboard, setDashboard] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);

  useEffect(() => {
    async function cargarDashboard() {
      try {
        setLoadingDashboard(true);

        const response = await obtenerDashboardAdmin();

        setDashboard(response.dashboard || null);
      } catch (error) {
        console.error("Error cargando dashboard admin:", error);
        setDashboard(null);
      } finally {
        setLoadingDashboard(false);
      }
    }

    cargarDashboard();
  }, []);

  const alertasRecientes = dashboard?.recientes?.alertas || [];

  return (
    <main className="min-h-full bg-[#EEF5F2] px-6 py-6">
      <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-7">
        <DashboardSection
          title="Resumen general"
          description="Vista rápida del estado actual del sistema IncuBase."
        >
          <AdminSummaryBar />
        </DashboardSection>

        <DashboardSection
          title="Seguimiento operativo"
          description="Alertas recientes y estados clave que requieren atención."
        >
          <AdminRecentAlerts
            alertas={alertasRecientes}
            loading={loadingDashboard}
          />
        </DashboardSection>

        <DashboardSection
          title="Estado operativo"
          description="Distribución actual de nidos y alertas por nivel."
        >
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.15fr_0.85fr]">
            <NidosEstadoChart />
            <AlertasNivelChart />
          </section>
        </DashboardSection>

        <DashboardSection
          title="Tendencias del sistema"
          description="Comportamiento mensual y ocupación de corrales."
        >
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <TendenciaMensualChart />
            <OcupacionCorralesChart />
          </section>
        </DashboardSection>

        <DashboardSection
          title="Análisis de resultados"
          description="Indicadores por especie y comportamiento de temperatura."
        >
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <ResultadosEspeciesChart />
            <TemperaturaPromedioChart />
          </section>
        </DashboardSection>

        <DashboardSection
          title="Actividad reciente"
          description="Últimos movimientos registrados dentro del sistema."
        >
          <AdminActivityPanel />
        </DashboardSection>
      </div>
    </main>
  );
}

export default DashboardAdminPage;
