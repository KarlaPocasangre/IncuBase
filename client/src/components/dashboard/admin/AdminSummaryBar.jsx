import {
  AlertTriangle,
  Egg,
  Fence,
  Percent,
  Users,
  Activity,
  ShieldCheck,
  Bell,
} from "lucide-react";

const toneStyles = {
  green: {
    iconBg: "bg-[#E4F7EE]",
    iconText: "text-[#0F7A4F]",
    dot: "bg-[#10B981]",
  },
  blue: {
    iconBg: "bg-[#EAF2FF]",
    iconText: "text-[#2563EB]",
    dot: "bg-[#3B82F6]",
  },
  orange: {
    iconBg: "bg-[#FFF3E5]",
    iconText: "text-[#F97316]",
    dot: "bg-[#F59E0B]",
  },
  red: {
    iconBg: "bg-[#FFECEC]",
    iconText: "text-[#EF4444]",
    dot: "bg-[#EF4444]",
  },
};

function SummarySkeleton() {
  return (
    <section className="w-full overflow-hidden rounded-[18px] border border-[#C9DDD8] bg-white shadow-sm">
      <div className="flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="h-5 w-44 max-w-full animate-pulse rounded-full bg-slate-100 sm:w-52" />
          <div className="mt-2 h-3 w-56 max-w-full animate-pulse rounded-full bg-slate-100 sm:w-72" />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-center">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-[46px] w-full animate-pulse rounded-full border border-[#D7E7E2] bg-[#F7FBFA] sm:w-[150px]"
            />
          ))}
        </div>
      </div>

      <div className="border-t border-[#DDEBE7] px-4 py-4 sm:px-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="h-[82px] animate-pulse rounded-2xl border border-[#D7E7E2] bg-[#F8FCFA]"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function AdminSummaryBar({ resumen, loading = false }) {
  if (loading) return <SummarySkeleton />;

  const safeResumen = {
    nidosRegistrados: resumen?.nidosRegistrados || 0,
    tasaEclosion: resumen?.tasaEclosion || 0,
    corralesActivos: resumen?.corralesActivos || 0,
    alertasCriticas: resumen?.alertasCriticas || 0,
    usuariosActivos: resumen?.usuariosActivos || 0,
  };

  const estadoOperativo = [
    {
      label: "Sistema",
      value: "Operativo",
      icon: ShieldCheck,
      tone: "green",
    },
    {
      label: "Alertas críticas pendientes",
      value: safeResumen.alertasCriticas,
      icon: Bell,
      tone: safeResumen.alertasCriticas > 0 ? "red" : "green",
    },
    {
      label: "Usuarios activos",
      value: safeResumen.usuariosActivos,
      icon: Users,
      tone: "blue",
    },
  ];

  const summaryItems = [
    {
      label: "Nidos registrados",
      value: safeResumen.nidosRegistrados,
      icon: Egg,
      tone: "green",
    },
    {
      label: "Tasa de eclosión",
      value: `${safeResumen.tasaEclosion}%`,
      icon: Percent,
      tone: "blue",
    },
    {
      label: "Corrales activos",
      value: safeResumen.corralesActivos,
      icon: Fence,
      tone: "green",
    },
    {
      label: "Alertas críticas pendientes",
      value: safeResumen.alertasCriticas,
      icon: AlertTriangle,
      tone: safeResumen.alertasCriticas > 0 ? "red" : "orange",
    },
    {
      label: "Usuarios activos",
      value: safeResumen.usuariosActivos,
      icon: Activity,
      tone: "orange",
    },
  ];

  return (
    <section className="w-full overflow-hidden rounded-[18px] border border-[#C9DDD8] bg-white shadow-sm">
      <div className="flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0F7A4F]" />

            <h2 className="min-w-0 text-base font-bold leading-snug text-[#0B2F2A] sm:text-[17px]">
              Temporada actual
            </h2>
          </div>

          <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">
            Resumen general del monitoreo y operación del sistema IncuBase.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-center lg:justify-end">
          {estadoOperativo.map((item) => {
            const Icon = item.icon;
            const tone = toneStyles[item.tone] || toneStyles.green;

            return (
              <div
                key={item.label}
                className="flex min-w-0 items-center gap-2 rounded-full border border-[#D7E7E2] bg-[#F7FBFA] px-3 py-2"
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${tone.iconBg} ${tone.iconText}`}
                >
                  <Icon size={15} strokeWidth={2.3} />
                </span>

                <div className="min-w-0 leading-tight">
                  <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {item.label}
                  </p>
                  <p className="truncate text-[12px] font-bold text-[#0B2F2A]">
                    {item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[#DDEBE7] px-4 py-4 sm:px-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {summaryItems.map((item) => {
            const Icon = item.icon;
            const tone = toneStyles[item.tone] || toneStyles.green;

            return (
              <article
                key={item.label}
                className="group flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-[#D7E7E2] bg-[#F8FCFA] px-4 py-3 transition hover:-translate-y-0.5 hover:border-[#9FC8BB] hover:bg-white hover:shadow-sm"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium leading-4 text-slate-500">
                    {item.label}
                  </p>
                  <p className="mt-1 truncate text-[22px] font-extrabold leading-tight text-[#071F1B]">
                    {item.value}
                  </p>
                </div>

                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone.iconBg} ${tone.iconText}`}
                >
                  <Icon size={19} strokeWidth={2.3} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default AdminSummaryBar;
