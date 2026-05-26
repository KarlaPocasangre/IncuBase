import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Turtle } from "lucide-react";

import AdminChartCard from "./AdminChartCard";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  const item = payload[0]?.payload;

  return (
    <div className="rounded-xl border border-[#C9DDD8] bg-white px-3 py-2 text-[12px] shadow-md">
      <p className="mb-1 font-semibold text-[#0B2F2A]">{label}</p>

      {item?.nombreCientifico ? (
        <p className="mb-2 italic text-slate-400">{item.nombreCientifico}</p>
      ) : null}

      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-slate-500">{entry.name}:</span>
            <span className="font-bold text-[#0B2F2A]">{entry.value}</span>
          </div>
        ))}

        <p className="text-slate-500">
          Tasa de éxito:{" "}
          <span className="font-bold text-[#0F7A4F]">
            {item?.tasaExito || 0}%
          </span>
        </p>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex h-[290px] items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] text-sm text-slate-500">
      Cargando resultados por especie...
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-[290px] flex-col items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] text-center">
      <Turtle className="h-9 w-9 text-[#7BB9A0]" />

      <p className="mt-3 text-sm font-bold text-[#163832]">
        No hay resultados por especie
      </p>

      <p className="mt-1 text-xs text-slate-500">
        Cuando registres nidos por especie, aparecerán aquí.
      </p>
    </div>
  );
}

function ResultadosEspeciesChart({ data = [], loading = false }) {
  const chartData = data.map((item) => ({
    especie: item.especie,
    nombreCientifico: item.nombreCientifico,
    nidos: Number(item.totalNidos || 0),
    neonatos: Number(item.totalNeonatosVivos || 0),
    tasaExito: Number(item.tasaExito || 0),
  }));

  const totalNidos = chartData.reduce((acc, item) => acc + item.nidos, 0);

  return (
    <AdminChartCard
      title="Resultados por especie"
      subtitle="Comparativa entre nidos registrados y neonatos vivos por especie."
      icon={Turtle}
      badge={`${totalNidos} nidos`}
      className="min-h-[380px]"
    >
      {loading ? (
        <LoadingState />
      ) : totalNidos > 0 ? (
        <div className="w-full min-w-0">
          <div className="h-[290px] w-full min-w-0">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={300}
              minHeight={250}
            >
              <BarChart
                data={chartData}
                margin={{
                  top: 12,
                  right: 16,
                  left: -18,
                  bottom: 0,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E3EFEB" />

                <XAxis
                  dataKey="especie"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#334155", fontSize: 11, fontWeight: 600 }}
                />

                <YAxis
                  allowDecimals={false}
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

                <Bar
                  dataKey="nidos"
                  name="Nidos"
                  fill="#0F7A4F"
                  radius={[10, 10, 0, 0]}
                  barSize={24}
                  isAnimationActive
                  animationDuration={900}
                  animationEasing="ease-out"
                />

                <Bar
                  dataKey="neonatos"
                  name="Neonatos vivos"
                  fill="#3B82F6"
                  radius={[10, 10, 0, 0]}
                  barSize={24}
                  isAnimationActive
                  animationDuration={900}
                  animationEasing="ease-out"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <EmptyState />
      )}
    </AdminChartCard>
  );
}

export default ResultadosEspeciesChart;
