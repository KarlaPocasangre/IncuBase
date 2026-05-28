import {
  FileSpreadsheet,
  FileText,
  Loader2,
  PlayCircle,
  TableProperties,
} from "lucide-react";

function ReportPreviewTable({
  report,
  loading = false,
  onGenerate,
  onExportPdf,
  onExportExcel,
}) {
  return (
    <section className="rounded-2xl border border-[#D8E5DF] bg-white shadow-sm">
      <div className="border-b border-[#D8E5DF] px-5 py-4">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E9F5F1]">
                <TableProperties className="h-4 w-4 text-[#0F6B3D]" />
              </span>

              <div>
                <h3 className="text-base font-bold text-[#163832]">
                  {report.title}
                </h3>

                <p className="mt-0.5 text-sm text-gray-500">
                  {report.subtitle}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <span className="w-fit rounded-full border border-[#BFD8D2] bg-[#EFF8F5] px-4 py-1.5 text-xs font-semibold text-[#0F6B3D]">
              Vista previa
            </span>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={onGenerate}
                disabled={loading}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#006B35] px-4 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-[1px] hover:bg-[#005A2C] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <PlayCircle className="h-4 w-4" />
                )}
                {loading ? "Generando..." : "Generar"}
              </button>

              <button
                type="button"
                onClick={onExportPdf}
                disabled={loading}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#D7E4E0] bg-white px-4 text-sm font-semibold text-[#111827] shadow-sm transition hover:bg-[#F8FCFA] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FileText className="h-4 w-4 text-red-500" />
                PDF
              </button>

              <button
                type="button"
                onClick={onExportExcel}
                disabled={loading}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#D7E4E0] bg-white px-4 text-sm font-semibold text-[#111827] shadow-sm transition hover:bg-[#F8FCFA] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                Excel
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 border-b border-[#D8E5DF] bg-[#F8FCFA] p-5 md:grid-cols-3">
        {report.indicators.map((indicator) => (
          <div
            key={indicator.label}
            className="rounded-xl border border-[#D8E5DF] bg-white p-4"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              {indicator.label}
            </p>

            <p className="mt-1 text-xl font-bold text-[#163832]">
              {indicator.value}
            </p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse">
          <thead className="bg-[#F8FCFA]">
            <tr>
              {report.columns.map((column) => (
                <th
                  key={column}
                  className="border-b border-[#D8E5DF] px-5 py-3 text-left text-xs font-bold uppercase tracking-wide text-gray-500"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E5ECE9]">
            {report.rows.map((row, rowIndex) => (
              <tr
                key={`${row[0]}-${rowIndex}`}
                className="transition hover:bg-[#F8FCFA]"
              >
                {row.map((cell, cellIndex) => (
                  <td
                    key={`${cell}-${cellIndex}`}
                    className="px-5 py-4 text-sm text-[#163832]"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ReportPreviewTable;
