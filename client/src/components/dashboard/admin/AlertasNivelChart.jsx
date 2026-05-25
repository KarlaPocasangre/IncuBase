import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { AlertTriangle } from "lucide-react";

import AdminChartCard from "./AdminChartCard";

const levelColors = {
  baja: "#10B981",
  media: "#F59E0B",
  alta: "#EF4444",
  critica: "#991B1B",
};

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-[#C9DDD8] bg-white px-3 py-2 text-[12px] shadow-md">
      <p className="font-semibold text-[#0B2F2A]">
        Nivel {item.label || item.nivel}
      </p>
      <p className="mt-1 text-slate-500">
        Total: <span className="font-bold text-[#0F7A4F]">{item.total}</span>
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-[275px] flex-col items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] text-center">
      <AlertTriangle className="h-9 w-9 text-[#7BB9A0]" />
      <p className="mt-3 text-sm font-bold text-[#163832]">
        No hay alertas registradas
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Las alertas generadas aparecerán clasificadas por nivel.
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex h-[275px] items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] text-sm text-slate-500">
      Cargando alertas por nivel...
    </div>
  );
}

function AlertasNivelChart({ data = [], loading = false }) {
  const alertasPorNivel = data.map((item) => ({
    nivel: item.nivel,
    label: item.label || item.nivel,
    total: Number(item.total || 0),
    color: item.color || levelColors[item.nivel] || "#0F7A4F",
  }));

  const totalAlertas = alertasPorNivel.reduce(
    (acc, item) => acc + item.total,
    0,
  );

  return (
    <AdminChartCard
      title="Alertas por nivel"
      subtitle="Clasificación de alertas generadas según su severidad."
      icon={AlertTriangle}
      badge={`${totalAlertas} alertas`}
      className="min-h-[360px]"
    >
      {loading ? (
        <LoadingState />
      ) : totalAlertas > 0 ? (
        <div className="w-full min-w-0">
          <div className="relative h-[220px] w-full min-w-0">
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-center">
              <p className="text-[26px] font-extrabold text-[#0B2F2A]">
                {totalAlertas}
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Alertas
              </p>
            </div>

            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={220}
              minHeight={220}
            >
              <PieChart>
                <Tooltip content={<CustomTooltip />} />

                <Pie
                  data={alertasPorNivel}
                  dataKey="total"
                  nameKey="label"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={4}
                  cornerRadius={8}
                  isAnimationActive
                  animationDuration={900}
                  animationEasing="ease-out"
                >
                  {alertasPorNivel.map((entry) => (
                    <Cell key={entry.nivel} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {alertasPorNivel.map((item) => (
              <div
                key={item.nivel}
                className="flex items-center justify-between rounded-xl border border-[#DDEBE7] bg-[#F8FCFA] px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-[12px] font-semibold text-[#334155]">
                    {item.label}
                  </span>
                </div>

                <span className="text-[12px] font-bold text-[#0B2F2A]">
                  {item.total}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <EmptyState />
      )}
    </AdminChartCard>
  );
}

export default AlertasNivelChart;
