import { CheckCircle2 } from "lucide-react";

function ReportTypeCard({ report, active, onSelect }) {
  const Icon = report.icon;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group rounded-2xl border p-4 text-left transition-all duration-200 ${
        active
          ? "border-[#0F6B3D] bg-[#EFF8F5] shadow-sm"
          : "border-[#D8E5DF] bg-white hover:-translate-y-0.5 hover:border-[#B6D5CC] hover:shadow-sm"
      }`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${report.bgColor}`}
        >
          <Icon className={`h-5 w-5 ${report.color}`} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-sm font-bold text-[#163832]">{report.title}</h4>

            {active && (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F6B3D]" />
            )}
          </div>

          <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-500">
            {report.description}
          </p>
        </div>
      </div>
    </button>
  );
}

export default ReportTypeCard;
