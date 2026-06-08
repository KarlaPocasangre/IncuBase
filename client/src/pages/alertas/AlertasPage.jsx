import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  Eye,
  Clock,
  CheckCircle2,
  X,
  Bell,
  CalendarClock,
  ListFilter,
  Loader2,
} from "lucide-react";

import {
  obtenerAlertas,
  obtenerResumenAlertas,
  actualizarEstadoAlerta,
  resolverAlerta,
} from "../../services/alertas.service";

import { getTiposAlertaRequest } from "../../services/catalogos.service";

import {
  alertasStatsConfig,
  estadoOptions,
  nivelOptions,
  getEstadoStyles,
  getNivelStyles,
  formatEstado,
  formatNivel,
  getAlertaIcon,
  getNivelDotColor,
} from "./alertas.config";

import {
  formatFechaCompleta,
  formatTiempoRelativo,
} from "../../utils/fecha.helpers";

function getRelacionado(alerta) {
  const corral = alerta.corral?.codigo;
  const nido = alerta.nido?.codigo_nido;
  const tipo = alerta.tipo_alerta?.nombre || "";

  if (corral && nido) return `${corral} · ${nido}`;
  if (corral) return corral;
  if (nido) return nido;
  if (tipo) return tipo;

  return "Sin relación asignada";
}

function AlertasPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const alertaRefs = useRef({});

  const [alertas, setAlertas] = useState([]);
  const [resumen, setResumen] = useState({
    pendientes: 0,
    enProceso: 0,
    resueltas: 0,
    criticas: 0,
  });

  const [tiposAlerta, setTiposAlerta] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("todos");
  const [nivelFilter, setNivelFilter] = useState("todos");
  const [tipoFilter, setTipoFilter] = useState("todos");
  const [selectedAlerta, setSelectedAlerta] = useState(null);
  const [highlightedAlertaId, setHighlightedAlertaId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const filtrosApi = useMemo(() => {
    return {
      busqueda: searchTerm || undefined,
      estado: estadoFilter !== "todos" ? estadoFilter : undefined,
      nivel: nivelFilter !== "todos" ? nivelFilter : undefined,
      tipoAlerta: tipoFilter !== "todos" ? tipoFilter : undefined,
    };
  }, [searchTerm, estadoFilter, nivelFilter, tipoFilter]);

  async function cargarAlertas() {
    try {
      setLoading(true);

      const [alertasResponse, resumenResponse, tiposResponse] =
        await Promise.all([
          obtenerAlertas(filtrosApi),
          obtenerResumenAlertas(),
          getTiposAlertaRequest(),
        ]);

      setAlertas(alertasResponse.alertas || []);

      setResumen(
        resumenResponse.resumen || {
          pendientes: 0,
          enProceso: 0,
          resueltas: 0,
          criticas: 0,
        },
      );

      setTiposAlerta(tiposResponse || []);
    } catch (error) {
      console.error("Error cargando alertas:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    cargarAlertas();
  }, [filtrosApi]);

  useEffect(() => {
    const focusAlertaId = location.state?.focusAlertaId;

    if (!focusAlertaId || loading || alertas.length === 0) return;

    const alertaElement = alertaRefs.current[focusAlertaId];

    if (!alertaElement) return;

    setHighlightedAlertaId(focusAlertaId);

    alertaElement.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    const timeoutId = setTimeout(() => {
      setHighlightedAlertaId(null);

      navigate(location.pathname, {
        replace: true,
        state: {},
      });
    }, 2600);

    return () => clearTimeout(timeoutId);
  }, [location.state, location.pathname, loading, alertas, navigate]);

  const limpiarFiltros = () => {
    setSearchTerm("");
    setEstadoFilter("todos");
    setNivelFilter("todos");
    setTipoFilter("todos");
  };

  const marcarEnProceso = async () => {
    if (!selectedAlerta) return;

    try {
      setActionLoading(true);

      await actualizarEstadoAlerta(selectedAlerta.id_alerta, "en_proceso");
      setSelectedAlerta(null);
      await cargarAlertas();
    } catch (error) {
      console.error("Error actualizando alerta:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const marcarResuelta = async () => {
    if (!selectedAlerta) return;

    try {
      setActionLoading(true);

      await resolverAlerta(selectedAlerta.id_alerta);
      setSelectedAlerta(null);
      await cargarAlertas();
    } catch (error) {
      console.error("Error resolviendo alerta:", error);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="w-full min-w-0 overflow-x-hidden space-y-4 sm:space-y-6">
      <section className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {alertasStatsConfig.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.title}
              className="min-w-0 rounded-2xl border border-[#D8E5DF] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5"
            >
              <div className="flex min-w-0 items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-2 text-2xl font-bold text-[#163832] sm:text-3xl">
                    {resumen[stat.key] || 0}
                  </h3>
                </div>

                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${stat.bgColor}`}
                >
                  <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${stat.iconColor}`} />
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-500">{stat.description}</p>
            </article>
          );
        })}
      </section>

      <section className="min-w-0 overflow-hidden rounded-2xl border border-[#D8E5DF] bg-white shadow-sm">
        <div className="border-b border-[#D8E5DF] px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <Bell className="h-5 w-5 shrink-0 text-orange-500" />

                <h2 className="truncate text-base font-bold text-[#163832] sm:text-lg">
                  Centro de alertas
                </h2>
              </div>

              <p className="mt-1 text-sm leading-5 text-gray-500">
                Consulta, filtra y gestiona las alertas generadas por el
                sistema.
              </p>
            </div>

            <span className="w-fit rounded-full border border-[#BFD8D2] bg-[#EFF8F5] px-4 py-1.5 text-xs font-semibold text-[#0F6B3D]">
              {alertas.length} alertas encontradas
            </span>
          </div>
        </div>

        <div className="space-y-4 border-b border-[#D8E5DF] px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-center gap-2">
            <ListFilter className="h-4 w-4 text-[#0F6B3D]" />

            <h3 className="text-sm font-semibold text-[#163832]">Filtros</h3>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr_auto] lg:gap-4">
            <div className="relative min-w-0">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <input
                type="text"
                placeholder="Buscar alerta..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="input-base input-icon-left"
              />
            </div>

            <select
              value={estadoFilter}
              onChange={(event) => setEstadoFilter(event.target.value)}
              className="select-base"
            >
              {estadoOptions.map((estado) => (
                <option key={estado.value} value={estado.value}>
                  {estado.label}
                </option>
              ))}
            </select>

            <select
              value={nivelFilter}
              onChange={(event) => setNivelFilter(event.target.value)}
              className="select-base"
            >
              {nivelOptions.map((nivel) => (
                <option key={nivel.value} value={nivel.value}>
                  {nivel.label}
                </option>
              ))}
            </select>

            <select
              value={tipoFilter}
              onChange={(event) => setTipoFilter(event.target.value)}
              className="select-base"
            >
              <option value="todos">Todos los tipos</option>

              {tiposAlerta.map((tipo) => (
                <option key={tipo.id_tipo_alerta} value={tipo.id_tipo_alerta}>
                  {tipo.nombre}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={limpiarFiltros}
              className="h-[45px] rounded-lg border border-[#D7E4E0] bg-white px-5 text-sm font-semibold text-[#163832] shadow-sm transition hover:border-[#7BB9A0] hover:bg-[#EFF8F5] hover:text-[#0F6B3D] focus:outline-none focus:ring-4 focus:ring-[#7BB9A0]/20"
            >
              Limpiar
            </button>
          </div>
        </div>

        <div className="min-w-0 p-4 sm:p-6">
          {loading ? (
            <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] px-4 text-center text-sm text-gray-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Cargando alertas...
            </div>
          ) : alertas.length > 0 ? (
            <div className="space-y-3">
              {alertas.map((alerta) => {
                const tipoNombre = alerta.tipo_alerta?.nombre || "";
                const Icon = getAlertaIcon(tipoNombre);

                return (
                  <article
                    key={alerta.id_alerta}
                    ref={(element) => {
                      alertaRefs.current[alerta.id_alerta] = element;
                    }}
                    className={`group min-w-0 rounded-2xl border bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#B6D5CC] hover:bg-[#F8FCFA] hover:shadow-sm ${
                      highlightedAlertaId === alerta.id_alerta
                        ? "alert-focus border-[#0F6B3D]"
                        : "border-[#D8E5DF]"
                    }`}
                  >
                    <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                        <span
                          className={`mt-5 h-2.5 w-2.5 shrink-0 rounded-full ${getNivelDotColor(
                            alerta.nivel,
                          )}`}
                        />

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D8E5DF] bg-white shadow-sm sm:h-12 sm:w-12">
                          <Icon className="h-5 w-5 text-[#163832]" />
                        </div>

                        <div className="min-w-0">
                          <h3 className="line-clamp-2 text-sm font-bold leading-5 text-[#163832]">
                            {alerta.titulo}
                          </h3>

                          <p className="mt-1 truncate text-sm text-gray-500">
                            {getRelacionado(alerta)}
                          </p>

                          <p className="mt-1 line-clamp-2 max-w-2xl text-xs leading-5 text-gray-400">
                            {alerta.mensaje}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pl-6 sm:gap-3 lg:justify-end lg:pl-0">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${getNivelStyles(
                            alerta.nivel,
                          )}`}
                        >
                          {formatNivel(alerta.nivel)}
                        </span>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${getEstadoStyles(
                            alerta.estado,
                          )}`}
                        >
                          {formatEstado(alerta.estado)}
                        </span>

                        <div
                          title={formatFechaCompleta(alerta.fecha_generacion)}
                          className="flex items-center gap-1 text-xs text-gray-500"
                        >
                          <CalendarClock className="h-4 w-4" />
                          {formatTiempoRelativo(alerta.fecha_generacion)}
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedAlerta(alerta)}
                          className="flex h-9 items-center gap-2 rounded-xl border border-[#D8E5DF] px-3 text-xs font-semibold text-[#163832] transition hover:border-[#0F6B3D] hover:bg-[#EFF8F5] hover:text-[#0F6B3D]"
                        >
                          <Eye className="h-4 w-4" />
                          Ver
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] px-4 text-center">
              <Bell className="h-10 w-10 text-[#7BB9A0]" />

              <h3 className="mt-3 text-sm font-bold text-[#163832]">
                No se encontraron alertas
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Prueba limpiando los filtros o cambiando la búsqueda.
              </p>
            </div>
          )}
        </div>
      </section>

      {selectedAlerta && (
        <AlertaDetalleModal
          alerta={selectedAlerta}
          actionLoading={actionLoading}
          onClose={() => setSelectedAlerta(null)}
          onMarcarEnProceso={marcarEnProceso}
          onMarcarResuelta={marcarResuelta}
        />
      )}
    </div>
  );
}

function AlertaDetalleModal({
  alerta,
  actionLoading,
  onClose,
  onMarcarEnProceso,
  onMarcarResuelta,
}) {
  const tipoNombre = alerta.tipo_alerta?.nombre || "Alerta";
  const Icon = getAlertaIcon(tipoNombre);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4">
      <div className="flex max-h-[calc(100dvh-24px)] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[calc(100dvh-32px)]">
        <div className="shrink-0 border-b border-[#D8E5DF] px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#163832] sm:text-lg">
                Detalle de alerta
              </h2>

              <p className="mt-1 text-xs leading-5 text-gray-500 sm:text-sm">
                Información completa de la alerta seleccionada
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
              aria-label="Cerrar modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="incubase-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          <div className="space-y-4 sm:space-y-5">
            <div className="flex items-start gap-3 rounded-2xl border border-[#D8E5DF] bg-[#F8FCFA] p-4 sm:gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm sm:h-12 sm:w-12">
                <Icon className="h-5 w-5 text-[#163832]" />
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-bold leading-5 text-[#163832] sm:text-base">
                  {alerta.titulo}
                </h3>

                <p className="mt-1 break-words text-sm leading-5 text-gray-500">
                  {alerta.mensaje}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <DetailItem label="Tipo" value={tipoNombre} />
              <DetailItem label="Relacionado" value={getRelacionado(alerta)} />

              <DetailItem
                label="Nivel"
                value={formatNivel(alerta.nivel)}
                badgeClass={getNivelStyles(alerta.nivel)}
              />

              <DetailItem
                label="Estado"
                value={formatEstado(alerta.estado)}
                badgeClass={getEstadoStyles(alerta.estado)}
              />

              <DetailItem
                label="Fecha"
                value={formatFechaCompleta(alerta.fecha_generacion)}
              />

              <DetailItem
                label="Tiempo"
                value={formatTiempoRelativo(alerta.fecha_generacion)}
              />
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-[#D8E5DF] bg-white px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={actionLoading}
              className="h-11 rounded-xl border border-[#D8E5DF] px-5 text-sm font-semibold text-[#163832] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cerrar
            </button>

            {alerta.estado !== "en_proceso" && alerta.estado !== "resuelta" && (
              <button
                type="button"
                onClick={onMarcarEnProceso}
                disabled={actionLoading}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Clock className="h-4 w-4" />
                Marcar en proceso
              </button>
            )}

            {alerta.estado !== "resuelta" && (
              <button
                type="button"
                onClick={onMarcarResuelta}
                disabled={actionLoading}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0F6B3D] px-5 text-sm font-semibold text-white transition hover:bg-[#0B5732] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                Resolver alerta
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value, badgeClass }) {
  return (
    <div className="min-w-0 rounded-xl border border-[#D8E5DF] bg-white p-4">
      <p className="truncate text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>

      {badgeClass ? (
        <span
          className={`mt-2 inline-flex max-w-full rounded-full border px-3 py-1 text-xs font-semibold ${badgeClass}`}
        >
          <span className="truncate">{value}</span>
        </span>
      ) : (
        <p className="mt-2 break-words text-sm font-semibold text-[#163832]">
          {value || "Sin datos"}
        </p>
      )}
    </div>
  );
}

export default AlertasPage;
