import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  History,
  Thermometer,
  Waves,
} from "lucide-react";

import TemperaturaForm from "../../../components/temperatura/TemperaturaForm";
import MedicionesTemperaturaCard from "../../../components/temperatura/MedicionesTemperaturaCard";
import HistorialTemperatura from "../../../components/temperatura/HistorialTemperatura";
import TemperaturaDetailModal from "../../../components/temperatura/TemperaturaDetailModal";
import TemperaturaEditModal from "../../../components/temperatura/TemperaturaEditModal";
import SaveButton from "../../../components/common/SaveButton";
import ClearButton from "../../../components/common/ClearButton";

import {
  actualizarGrupoRegistrosTemperatura,
  actualizarRegistroTemperatura,
  crearRegistroTemperatura,
  obtenerRegistrosTemperatura,
  obtenerResumenTemperaturas,
} from "../../../services/temperaturas.service";

import { obtenerCorrales } from "../../../services/corrales.service";

import {
  buildTemperaturaPayload,
  getMedicionesValidas,
  validarFormularioTemperatura,
} from "../../../utils/temperaturas.helpers";

import {
  showInvalidDataAlert,
  showRegisterError,
  showRegisterSuccess,
  showUpdateError,
  showUpdateSuccess,
} from "../../../utils/alerts";

import {
  temperaturaTabs,
  getPromedioMediciones,
  getEstadoPorPromedio,
  formatEstadoTemperatura,
} from "./temperatura.config";

const TEMPERATURA_MODULE = {
  article: "El",
  label: "registro de temperatura",
};

const initialFormData = {
  idCorral: "",
  fechaHoraMedicion: "",
  observaciones: "",
};

const initialResumenTemperatura = {
  registrosHoy: 0,
  totalRegistros: 0,
  totalMediciones: 0,
  promedioGeneral: 0,
  temperaturaMaxima: 0,
  temperaturaMinima: 0,
  fueraRango: 0,
  registrosConAlerta: 0,
  estadoGeneral: "sin_datos",
};

const createInitialMedicion = () => ({
  id: crypto.randomUUID(),
  profundidad: "",
  temperatura: "",
  orden: "Primera medición",
});

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getEstadoCorral(corral) {
  return (
    corral.estado ||
    corral.estado_corral?.nombre ||
    corral.estadoCorral ||
    corral.nombre_estado ||
    ""
  );
}

function TemperaturaPage() {
  const [activeTab, setActiveTab] = useState(temperaturaTabs.registro);
  const [selectedRegistro, setSelectedRegistro] = useState(null);
  const [editingRegistro, setEditingRegistro] = useState(null);

  const [corrales, setCorrales] = useState([]);
  const [registrosTemperatura, setRegistrosTemperatura] = useState([]);
  const [resumenTemperatura, setResumenTemperatura] = useState(
    initialResumenTemperatura,
  );

  const [loading, setLoading] = useState(false);
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const [loadingCorrales, setLoadingCorrales] = useState(false);
  const [loadingTemperaturas, setLoadingTemperaturas] = useState(false);

  const [formData, setFormData] = useState(initialFormData);
  const [mediciones, setMediciones] = useState([createInitialMedicion()]);

  const cargarDatosTemperatura = useCallback(async () => {
    try {
      setLoadingTemperaturas(true);

      const [resumenResponse, registrosResponse] = await Promise.all([
        obtenerResumenTemperaturas(),
        obtenerRegistrosTemperatura(),
      ]);

      setResumenTemperatura(
        resumenResponse?.resumen || initialResumenTemperatura,
      );

      setRegistrosTemperatura(registrosResponse?.registros || []);
    } catch (error) {
      console.error("Error al cargar datos de temperatura:", error);
      setResumenTemperatura(initialResumenTemperatura);
      setRegistrosTemperatura([]);
    } finally {
      setLoadingTemperaturas(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const cargarCorrales = async () => {
      try {
        setLoadingCorrales(true);

        const data = await obtenerCorrales();
        const corralesData = data?.corrales || [];

        const corralesActivos = corralesData
          .map((corral) => ({
            id: corral.id || corral.id_corral,
            codigo: corral.codigo,
            ubicacion: corral.ubicacion,
            estado: getEstadoCorral(corral),
            tipo: corral.tipo,
          }))
          .filter((corral) => normalizeText(corral.estado) === "activo");

        if (isMounted) {
          setCorrales(corralesActivos);
        }
      } catch (error) {
        console.error("Error al cargar corrales:", error);

        if (isMounted) {
          setCorrales([]);
        }
      } finally {
        if (isMounted) {
          setLoadingCorrales(false);
        }
      }
    };

    cargarCorrales();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    cargarDatosTemperatura();
  }, [cargarDatosTemperatura]);

  const medicionesValidas = useMemo(() => {
    return getMedicionesValidas(mediciones);
  }, [mediciones]);

  const promedio = useMemo(() => {
    return getPromedioMediciones(mediciones);
  }, [mediciones]);

  const estadoPromedio = useMemo(() => {
    return getEstadoPorPromedio(promedio);
  }, [promedio]);

  const mensajeValidacion = useMemo(() => {
    return validarFormularioTemperatura(formData, mediciones);
  }, [formData, mediciones]);

  const puedeGuardar = !mensajeValidacion && !loading && corrales.length > 0;

  const statsTemperatura = useMemo(() => {
    const promedioGeneral =
      resumenTemperatura.promedioGeneral > 0
        ? `${resumenTemperatura.promedioGeneral} °C`
        : "Sin datos";

    const estadoGeneral =
      resumenTemperatura.estadoGeneral === "fuera_rango"
        ? "Fuera de rango"
        : resumenTemperatura.estadoGeneral === "normal"
          ? "Normal"
          : "Sin datos";

    const estadoGeneralFueraRango =
      resumenTemperatura.estadoGeneral === "fuera_rango";

    return [
      {
        title: "Registros hoy",
        value: resumenTemperatura.registrosHoy,
        description: loadingTemperaturas
          ? "Cargando mediciones..."
          : "Mediciones realizadas",
        icon: Thermometer,
        bgColor: "bg-emerald-50",
        iconColor: "text-emerald-600",
      },
      {
        title: "Promedio general",
        value: promedioGeneral,
        description: "Temperatura promedio",
        icon: Waves,
        bgColor: "bg-blue-50",
        iconColor: "text-blue-600",
      },
      {
        title: "Fuera de rango",
        value: resumenTemperatura.fueraRango,
        description: "Registros con alerta",
        icon: AlertTriangle,
        bgColor: "bg-red-50",
        iconColor: "text-red-500",
      },
      {
        title: "Estado general",
        value: estadoGeneral,
        description: "Últimas mediciones",
        icon: CheckCircle2,
        bgColor: estadoGeneralFueraRango ? "bg-red-50" : "bg-emerald-50",
        iconColor: estadoGeneralFueraRango
          ? "text-red-500"
          : "text-emerald-600",
      },
    ];
  }, [resumenTemperatura, loadingTemperaturas]);

  const handleChangeForm = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddMedicion = () => {
    setMediciones((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        profundidad: "",
        temperatura: "",
        orden: "Control adicional",
      },
    ]);
  };

  const handleChangeMedicion = (id, field, value) => {
    setMediciones((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    );
  };

  const handleRemoveMedicion = (id) => {
    setMediciones((prev) => {
      if (prev.length === 1) return prev;

      return prev.filter((item) => item.id !== id);
    });
  };

  const handleClearForm = () => {
    setFormData(initialFormData);
    setMediciones([createInitialMedicion()]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const errorValidacion = validarFormularioTemperatura(formData, mediciones);

    if (errorValidacion) {
      showInvalidDataAlert({
        text: errorValidacion,
      });
      return;
    }

    try {
      setLoading(true);

      const payload = buildTemperaturaPayload(formData, mediciones);

      await crearRegistroTemperatura(payload);
      await cargarDatosTemperatura();

      await showRegisterSuccess({
        module: TEMPERATURA_MODULE,
      });

      handleClearForm();
    } catch (error) {
      console.error("Error al registrar temperatura:", error);

      showRegisterError({
        module: TEMPERATURA_MODULE,
        error,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRegistro = async (idRegistroTemperatura, payload) => {
    try {
      setLoadingUpdate(true);

      if (editingRegistro?.esRegistroAgrupado) {
        await actualizarGrupoRegistrosTemperatura({
          ...payload,
          idsRegistros: editingRegistro.idsRegistros,
        });
      } else {
        await actualizarRegistroTemperatura(idRegistroTemperatura, payload);
      }

      await cargarDatosTemperatura();

      await showUpdateSuccess({
        module: TEMPERATURA_MODULE,
      });

      setEditingRegistro(null);
    } catch (error) {
      console.error("Error al actualizar temperatura:", error);

      showUpdateError({
        module: TEMPERATURA_MODULE,
        error,
      });
    } finally {
      setLoadingUpdate(false);
    }
  };

  const corralSeleccionado =
    corrales.find((corral) => Number(corral.id) === Number(formData.idCorral))
      ?.codigo || "Sin seleccionar";

  const promedioLabel =
    promedio === null || promedio === undefined
      ? "Sin datos"
      : `${promedio} °C`;

  const estadoLabel = formatEstadoTemperatura(estadoPromedio);

  const estadoClassName =
    estadoPromedio === "fuera_rango"
      ? "text-red-600"
      : estadoPromedio === "normal"
        ? "text-emerald-600"
        : "text-gray-500";

  return (
    <div className="w-full min-w-0 overflow-x-hidden space-y-4 sm:space-y-6">
      <section className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {statsTemperatura.map((stat) => {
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

                  <h3 className="mt-2 break-words text-2xl font-bold leading-tight text-[#163832] sm:text-3xl">
                    {stat.value}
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
        <div className="border-b border-[#D8E5DF] px-4 pt-4 sm:px-6 sm:pt-5">
          <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <Thermometer className="h-5 w-5 shrink-0 text-[#0F6B3D]" />

                <h2 className="truncate text-base font-bold text-[#163832] sm:text-lg">
                  Módulo de temperatura
                </h2>
              </div>

              <p className="mt-1 text-sm leading-5 text-gray-500">
                Registra mediciones generales por corral y consulta el historial
                de monitoreo.
              </p>
            </div>

            <div className="grid w-full grid-cols-1 gap-1 rounded-xl bg-[#EFF8F5] p-1 sm:grid-cols-2 lg:w-auto">
              <button
                type="button"
                onClick={() => setActiveTab(temperaturaTabs.registro)}
                className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition sm:px-4 ${
                  activeTab === temperaturaTabs.registro
                    ? "bg-white text-[#0F6B3D] shadow-sm"
                    : "text-gray-500 hover:text-[#0F6B3D]"
                }`}
              >
                <Activity className="h-4 w-4 shrink-0" />
                <span className="truncate">Registrar temperatura</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab(temperaturaTabs.historial)}
                className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition sm:px-4 ${
                  activeTab === temperaturaTabs.historial
                    ? "bg-white text-[#0F6B3D] shadow-sm"
                    : "text-gray-500 hover:text-[#0F6B3D]"
                }`}
              >
                <History className="h-4 w-4 shrink-0" />
                <span className="truncate">Historial</span>
              </button>
            </div>
          </div>
        </div>

        <div className="min-w-0 p-4 sm:p-6">
          {activeTab === temperaturaTabs.registro ? (
            <form
              onSubmit={handleSubmit}
              className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_420px] xl:gap-6"
            >
              <div className="min-w-0 space-y-5 sm:space-y-6">
                <TemperaturaForm
                  formData={formData}
                  corralesOptions={corrales}
                  onChange={handleChangeForm}
                  loadingCorrales={loadingCorrales}
                />

                <MedicionesTemperaturaCard
                  mediciones={mediciones}
                  promedio={promedio}
                  estadoPromedio={estadoPromedio}
                  onAddMedicion={handleAddMedicion}
                  onChangeMedicion={handleChangeMedicion}
                  onRemoveMedicion={handleRemoveMedicion}
                />
              </div>

              <aside className="h-fit min-w-0 rounded-2xl border border-[#D8E5DF] bg-[#F8FCFA] p-4 sm:p-5">
                <h3 className="text-base font-bold text-[#163832]">
                  Resumen del registro
                </h3>

                <p className="mt-1 text-sm leading-5 text-gray-500">
                  Verifica los datos antes de guardar la medición.
                </p>

                <div className="mt-5 space-y-3">
                  <ResumenItem label="Corral" value={corralSeleccionado} />

                  <ResumenItem
                    label="Aplicación"
                    value="Todos los nidos activos del corral"
                  />

                  <ResumenItem
                    label="Exclusiones"
                    value="Eclosionados y exhumados"
                  />

                  <ResumenItem
                    label="Mediciones"
                    value={`${medicionesValidas.length} registradas`}
                  />

                  <ResumenItem label="Promedio" value={promedioLabel} />

                  <ResumenItem
                    label="Estado"
                    value={estadoLabel}
                    valueClassName={estadoClassName}
                  />
                </div>

                {mensajeValidacion && (
                  <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
                    {mensajeValidacion}
                  </div>
                )}

                <div className="mt-6 flex flex-col gap-3">
                  <SaveButton
                    type="submit"
                    disabled={!puedeGuardar}
                    className={
                      !puedeGuardar ? "cursor-not-allowed opacity-60" : ""
                    }
                  >
                    {loading ? "Guardando..." : "Guardar registro"}
                  </SaveButton>

                  <ClearButton
                    type="button"
                    onClick={handleClearForm}
                    variant="form"
                    className="w-full"
                  >
                    Limpiar formulario
                  </ClearButton>
                </div>
              </aside>
            </form>
          ) : (
            <div className="min-w-0 overflow-x-hidden">
              <HistorialTemperatura
                registros={registrosTemperatura}
                onViewDetail={setSelectedRegistro}
                onEdit={setEditingRegistro}
                loading={loadingTemperaturas}
              />
            </div>
          )}
        </div>
      </section>

      {selectedRegistro && (
        <TemperaturaDetailModal
          registro={selectedRegistro}
          onClose={() => setSelectedRegistro(null)}
        />
      )}

      {editingRegistro && (
        <TemperaturaEditModal
          registro={editingRegistro}
          onClose={() => setEditingRegistro(null)}
          onSubmit={handleUpdateRegistro}
          loading={loadingUpdate}
        />
      )}
    </div>
  );
}

function ResumenItem({ label, value, valueClassName = "text-[#163832]" }) {
  return (
    <div className="min-w-0 rounded-xl border border-[#D8E5DF] bg-white p-4">
      <p className="truncate text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className={`mt-1 break-words text-sm font-bold ${valueClassName}`}>
        {value}
      </p>
    </div>
  );
}

export default TemperaturaPage;
