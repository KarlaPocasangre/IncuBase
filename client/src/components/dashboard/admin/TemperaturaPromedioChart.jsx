import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Thermometer } from "lucide-react";

import AdminChartCard from "./AdminChartCard";

function formatFechaCorta(fecha) {
  if (!fecha) return "Sin fecha";

  return new Date(fecha).toLocaleDateString("es-SV", {
    day: "2-digit",
    month: "short",
  });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  const item = payload[0]?.payload;

  return (
    <div className="rounded-xl border border-[#C9DDD8] bg-white px-3 py-2 text-[12px] shadow-md">
      <p className="mb-1 font-semibold text-[#0B2F2A]">{label}</p>

      <p className="mb-2 text-slate-400">
        {item?.corral || "Sin corral"} · {item?.sector || "Sin sector"}
      </p>

      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-slate-500">{entry.name}:</span>
            <span className="font-bold text-[#0B2F2A]">{entry.value} °C</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex h-[290px] items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] text-sm text-slate-500">
      Cargando temperaturas...
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-[290px] flex-col items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] text-center">
      <Thermometer className="h-9 w-9 text-[#7BB9A0]" />

      <p className="mt-3 text-sm font-bold text-[#163832]">
        No hay temperaturas registradas
      </p>

      <p className="mt-1 text-xs text-slate-500">
        Cuando registres mediciones, aparecerán aquí.
      </p>
    </div>
  );
}

function TemperaturaPromedioChart({ data = [], loading = false }) {
  const chartData = data.map((item) => ({
    dia: formatFechaCorta(item.fecha),
    promedio: Number(item.promedio || 0),
    corral: item.corral,
    sector: item.sector,
  }));

  const promedioGeneral =
    chartData.length > 0
      ? (
          chartData.reduce((acc, item) => acc + item.promedio, 0) /
          chartData.length
        ).toFixed(1)
      : "0.0";

  const tieneDatos = chartData.some((item) => item.promedio > 0);

  return (
    <AdminChartCard
      title="Temperatura promedio"
      subtitle="Comportamiento reciente de temperatura registrada en corrales."
      icon={Thermometer}
      badge={`${promedioGeneral} °C prom.`}
      className="min-h-[380px]"
    >
      {loading ? (
        <LoadingState />
      ) : tieneDatos ? (
        <div className="w-full min-w-0">
          <div className="h-[290px] w-full min-w-0">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={300}
              minHeight={250}
            >
              <LineChart
                data={chartData}
                margin={{
                  top: 12,
                  right: 18,
                  left: -18,
                  bottom: 0,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E3EFEB" />

                <XAxis
                  dataKey="dia"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#334155", fontSize: 11, fontWeight: 600 }}
                />

                <YAxis
                  domain={["dataMin - 1", "dataMax + 1"]}
                  tickFormatter={(value) => `${value}°`}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                />

                <Tooltip content={<CustomTooltip />} />

                <Legend
                  iconType="circle"
                  wrapperStyle={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#334155",
                    paddingTop: 12,
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="promedio"
                  name="Promedio"
                  stroke="#0F7A4F"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    strokeWidth: 2,
                    fill: "#FFFFFF",
                    stroke: "#0F7A4F",
                  }}
                  activeDot={{
                    r: 6,
                    strokeWidth: 2,
                    fill: "#0F7A4F",
                    stroke: "#FFFFFF",
                  }}
                  isAnimationActive
                  animationDuration={950}
                  animationEasing="ease-out"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <EmptyState />
      )}
    </AdminChartCard>
  );
}

export default TemperaturaPromedioChart;
