import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartNoAxesColumnIncreasing } from "lucide-react";

import AdminChartCard from "./AdminChartCard";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-[#C9DDD8] bg-white px-3 py-2 text-[12px] shadow-md">
      <p className="mb-2 font-semibold text-[#0B2F2A]">{label}</p>

      <div className="space-y-1">
        {payload.map((item) => (
          <div key={item.dataKey} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-slate-500">{item.name}:</span>
            <span className="font-bold text-[#0B2F2A]">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex h-[240px] items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] px-4 text-center text-sm text-slate-500 sm:h-[290px]">
      Cargando tendencia mensual...
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] px-4 text-center sm:h-[290px]">
      <ChartNoAxesColumnIncreasing className="h-9 w-9 text-[#7BB9A0]" />

      <p className="mt-3 text-sm font-bold text-[#163832]">
        No hay actividad mensual
      </p>

      <p className="mt-1 text-xs text-slate-500">
        Cuando existan registros, se mostrará la tendencia.
      </p>
    </div>
  );
}

function TendenciaMensualChart({ data = [], loading = false }) {
  const chartData = data.map((item) => ({
    mes: item.mes,
    nidos: Number(item.nidos || 0),
    eclosiones: Number(item.eclosiones || 0),
    exhumaciones: Number(item.exhumaciones || 0),
  }));

  const totalRegistros = chartData.reduce(
    (acc, item) => acc + item.nidos + item.eclosiones + item.exhumaciones,
    0,
  );

  return (
    <AdminChartCard
      title="Tendencia mensual"
      subtitle="Comparativa mensual de nidos, eclosiones y exhumaciones."
      icon={ChartNoAxesColumnIncreasing}
      badge={`${chartData.length} meses`}
      className="min-h-[340px] sm:min-h-[380px]"
    >
      {loading ? (
        <LoadingState />
      ) : totalRegistros > 0 ? (
        <div className="w-full min-w-0 overflow-hidden">
          <div className="h-[260px] w-full min-w-0 overflow-hidden sm:h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{
                  top: 10,
                  right: 8,
                  left: -24,
                  bottom: 0,
                }}
              >
                <defs>
                  <linearGradient
                    id="nidosGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#0F7A4F" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#0F7A4F" stopOpacity={0.02} />
                  </linearGradient>

                  <linearGradient
                    id="eclosionesGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
                  </linearGradient>

                  <linearGradient
                    id="exhumacionesGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.02} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="#E3EFEB" />

                <XAxis
                  dataKey="mes"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748B", fontSize: 10 }}
                  tickMargin={8}
                  interval="preserveStartEnd"
                  minTickGap={14}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748B", fontSize: 10 }}
                  width={36}
                />

                <Tooltip content={<CustomTooltip />} />

                <Legend
                  iconType="circle"
                  wrapperStyle={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#334155",
                    paddingTop: 12,
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="nidos"
                  name="Nidos"
                  stroke="#0F7A4F"
                  strokeWidth={2.5}
                  fill="url(#nidosGradient)"
                  isAnimationActive
                  animationDuration={950}
                  animationEasing="ease-out"
                />

                <Area
                  type="monotone"
                  dataKey="eclosiones"
                  name="Eclosiones"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  fill="url(#eclosionesGradient)"
                  isAnimationActive
                  animationDuration={950}
                  animationEasing="ease-out"
                />

                <Area
                  type="monotone"
                  dataKey="exhumaciones"
                  name="Exhumaciones"
                  stroke="#F59E0B"
                  strokeWidth={2.5}
                  fill="url(#exhumacionesGradient)"
                  isAnimationActive
                  animationDuration={950}
                  animationEasing="ease-out"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <EmptyState />
      )}
    </AdminChartCard>
  );
}

export default TendenciaMensualChart;
