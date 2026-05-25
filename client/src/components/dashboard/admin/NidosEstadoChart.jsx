import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Egg } from "lucide-react";

import AdminChartCard from "./AdminChartCard";

const colors = {
  Registrado: "#14B8A6",
  "En incubación": "#0F7A4F",
  "Próximo a eclosión": "#F59E0B",
  Eclosionado: "#3B82F6",
  Exhumado: "#EF4444",
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-[#C9DDD8] bg-white px-3 py-2 text-[12px] shadow-md">
      <p className="font-semibold text-[#0B2F2A]">{label}</p>
      <p className="mt-1 text-slate-500">
        Total:{" "}
        <span className="font-bold text-[#0F7A4F]">{payload[0].value}</span>
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-[275px] flex-col items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] text-center">
      <Egg className="h-9 w-9 text-[#7BB9A0]" />
      <p className="mt-3 text-sm font-bold text-[#163832]">
        No hay datos de nidos
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Cuando registres nidos, aparecerán aquí.
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex h-[275px] items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] text-sm text-slate-500">
      Cargando distribución de nidos...
    </div>
  );
}

function NidosEstadoChart({ data = [], loading = false }) {
  const chartData = data.map((item) => ({
    estado: item.estado,
    total: Number(item.total || 0),
  }));

  const totalEstados = chartData.length;
  const totalNidos = chartData.reduce((acc, item) => acc + item.total, 0);

  return (
    <AdminChartCard
      title="Nidos por estado"
      subtitle="Distribución general de los nidos registrados en el sistema."
      icon={Egg}
      badge={`${totalEstados} estados`}
      className="min-h-[360px]"
    >
      {loading ? (
        <LoadingState />
      ) : totalNidos > 0 ? (
        <div className="h-[275px] w-full min-w-0">
          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={300}
            minHeight={240}
          >
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{
                top: 8,
                right: 24,
                left: 36,
                bottom: 8,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#E3EFEB"
              />

              <XAxis
                type="number"
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                tick={{ fill: "#64748B", fontSize: 11 }}
              />

              <YAxis
                dataKey="estado"
                type="category"
                axisLine={false}
                tickLine={false}
                width={120}
                tick={{ fill: "#334155", fontSize: 11, fontWeight: 600 }}
              />

              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "#F1F8F5" }}
              />

              <Bar
                dataKey="total"
                radius={[0, 10, 10, 0]}
                barSize={24}
                isAnimationActive
                animationDuration={900}
                animationEasing="ease-out"
              >
                {chartData.map((entry) => (
                  <Cell
                    key={entry.estado}
                    fill={colors[entry.estado] || "#0F7A4F"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyState />
      )}
    </AdminChartCard>
  );
}

export default NidosEstadoChart;
