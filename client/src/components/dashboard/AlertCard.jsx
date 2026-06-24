import { ChevronRight, Clock } from "lucide-react";

function AlertCard({
  title,
  description,
  level,
  time,
  color,
  dot,
  icon: Icon,
  onClick,
}) {
  return (
    <article className="group flex flex-col gap-3 rounded-xl border border-[#D6E1DE] bg-[#FAFCFB] px-4 py-4 transition hover:border-[#9CCABD] hover:bg-[#F4F8F6] sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dot}`} />

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#163832] shadow-sm">
          <Icon size={19} />
        </div>

        <div className="min-w-0">
          <h3 className="line-clamp-2 text-sm font-bold leading-5 text-[#163832] sm:truncate">
            {title}
          </h3>

          <p className="mt-0.5 line-clamp-2 text-xs leading-4 text-gray-500 sm:truncate">
            {description}
          </p>
        </div>
      </div>

      <div className="flex min-w-0 items-center justify-between gap-3 pl-8 sm:shrink-0 sm:justify-end sm:pl-0">
        <span
          className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${color}`}
        >
          {level}
        </span>

        <div className="hidden items-center gap-1 text-xs text-gray-500 sm:flex">
          <Clock size={14} />
          {time}
        </div>

        <button
          type="button"
          onClick={onClick}
          className="rounded-lg p-2 text-gray-400 transition hover:bg-white hover:text-[#006C3A]"
          aria-label="Ver detalle de alerta"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="flex items-center gap-1 pl-8 text-xs text-gray-500 sm:hidden">
        <Clock size={14} />
        {time}
      </div>
    </article>
  );
}

export default AlertCard;
