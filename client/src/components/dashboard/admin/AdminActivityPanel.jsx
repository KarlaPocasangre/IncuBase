import {
  Activity,
  AlertTriangle,
  Egg,
  Thermometer,
  Turtle,
} from "lucide-react";

import { formatTiempoRelativo } from "../../../utils/fecha.helpers";

const toneStyles = {
  green: {
    bg: "bg-[#E4F7EE]",
    text: "text-[#0F7A4F]",
    border: "border-[#BFE5D3]",
  },
  blue: {
    bg: "bg-[#EAF2FF]",
    text: "text-[#2563EB]",
    border: "border-[#C8DAFF]",
  },
  orange: {
    bg: "bg-[#FFF3E5]",
    text: "text-[#F97316]",
    border: "border-[#FFD8A8]",
  },
  red: {
    bg: "bg-[#FFECEC]",
    text: "text-[#EF4444]",
    border: "border-[#FFCACA]",
  },
};

function getActivityConfig(tipo) {
  const configs = {
    nido: {
      icon: Egg,
      tone: "green",
    },
    alerta: {
      icon: AlertTriangle,
      tone: "red",
    },
    temperatura: {
      icon: Thermometer,
      tone: "orange",
    },
    eclosion: {
      icon: Turtle,
      tone: "blue",
    },
  };

  return (
    configs[tipo] || {
      icon: Activity,
      tone: "green",
    }
  );
}

function LoadingState() {
  return (
    <div className="grid grid-cols-1 gap-3 p-5 lg:grid-cols-2 xl:grid-cols-5">
      {[1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="h-[145px] animate-pulse rounded-2xl border border-[#D7E7E2] bg-[#F8FCFA]"
        />
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex min-h-[170px] flex-col items-center justify-center p-5 text-center">
      <Activity className="h-9 w-9 text-[#7BB9A0]" />

      <p className="mt-3 text-sm font-bold text-[#163832]">
        No hay actividad reciente
      </p>

      <p className="mt-1 text-xs text-slate-500">
        Los últimos movimientos del sistema aparecerán aquí.
      </p>
    </div>
  );
}

function AdminActivityPanel({ actividad = [], loading = false }) {
  return (
    <section className="rounded-[18px] border border-[#C9DDD8] bg-white shadow-sm">
      <div className="flex items-start justify-between gap-4 border-b border-[#DDEBE7] px-5 py-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF5F1] text-[#0F7A4F]">
            <Activity size={18} strokeWidth={2.2} />
          </div>

          <div>
            <h3 className="text-[17px] font-bold text-[#0B2F2A]">
              Actividad reciente
            </h3>

            <p className="mt-1 text-[12px] text-slate-500">
              Últimos movimientos operativos registrados en el sistema.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingState />
      ) : actividad.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 p-5 lg:grid-cols-2 xl:grid-cols-5">
          {actividad.map((item) => {
            const config = getActivityConfig(item.tipo);
            const Icon = config.icon;
            const tone = toneStyles[config.tone] || toneStyles.green;

            return (
              <article
                key={item.id}
                className="group rounded-2xl border border-[#D7E7E2] bg-[#F8FCFA] p-4 transition hover:-translate-y-0.5 hover:border-[#9FC8BB] hover:bg-white hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${tone.bg} ${tone.text} ${tone.border}`}
                  >
                    <Icon size={17} strokeWidth={2.3} />
                  </div>

                  <span className="rounded-full bg-white px-2 py-1 text-[10px] font-semibold text-slate-400 ring-1 ring-[#E3EFEB]">
                    {formatTiempoRelativo(item.fecha)}
                  </span>
                </div>

                <h4 className="mt-4 text-[13px] font-bold text-[#0B2F2A]">
                  {item.titulo}
                </h4>

                <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-slate-500">
                  {item.descripcion}
                </p>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState />
      )}
    </section>
  );
}

export default AdminActivityPanel;
