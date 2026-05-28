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
  actualizarRegistroTemperatura,
  crearRegistroTemperatura,
  obtenerRegistrosTemperatura,
  obtenerResumenTemperaturas,
} from "../../../services/temperaturas.service";

import {
  obtenerCorrales,
  obtenerSectoresPorCorral,
} from "../../../services/corrales.service";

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
  idSector: "",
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

function TemperaturaPage() {
  const [activeTab, setActiveTab] = useState(temperaturaTabs.registro);
  const [selectedRegistro, setSelectedRegistro] = useState(null);
  const [editingRegistro, setEditingRegistro] = useState(null);

  const [corrales, setCorrales] = useState([]);
  const [sectores, setSectores] = useState([]);
  const [registrosTemperatura, setRegistrosTemperatura] = useState([]);
  const [resumenTemperatura, setResumenTemperatura] = useState(
    initialResumenTemperatura,
  );

  const [loading, setLoading] = useState(false);
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const [loadingCorrales, setLoadingCorrales] = useState(false);
  const [loadingSectores, setLoadingSectores] = useState(false);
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

        const corralesFormateados = corralesData.map((corral) => ({
          id: corral.id || corral.id_corral,
          codigo: corral.codigo,
          ubicacion: corral.ubicacion,
          estado: corral.estado,
          tipo: corral.tipo,
        }));

        if (isMounted) {
          setCorrales(corralesFormateados);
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

  useEffect(() => {
    let isMounted = true;

    const cargarSectores = async () => {
      if (!formData.idCorral) {
        setSectores([]);
        return;
      }

      try {
        setLoadingSectores(true);

        const data = await obtenerSectoresPorCorral(formData.idCorral);
        const sectoresData = data?.sectores || [];

        const sectoresFormateados = sectoresData.map((sector) => ({
          id: sector.id || sector.idSectorCorral || sector.id_sector_corral,
          idSectorCorral:
            sector.idSectorCorral || sector.id_sector_corral || sector.id,
          idCorral: sector.idCorral || sector.id_corral,
          codigo: sector.codigo || sector.codigo_sector,
          fila: sector.fila,
          columna: sector.columna,
          descripcion: sector.descripcion,
          tieneNido: sector.tieneNido,
          nido: sector.nido,
        }));

        if (isMounted) {
          setSectores(sectoresFormateados);
        }
      } catch (error) {
        console.error("Error al cargar sectores:", error);

        if (isMounted) {
          setSectores([]);
        }
      } finally {
        if (isMounted) {
          setLoadingSectores(false);
        }
      }
    };

    cargarSectores();

    return () => {
      isMounted = false;
    };
  }, [formData.idCorral]);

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

  const puedeGuardar = !mensajeValidacion && !loading;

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
      ...(name === "idCorral" ? { idSector: "" } : {}),
    }));

    if (name === "idCorral") {
      setSectores([]);
    }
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
    setSectores([]);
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

      await actualizarRegistroTemperatura(idRegistroTemperatura, payload);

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

  const sectorSeleccionado =
    sectores.find((sector) => Number(sector.id) === Number(formData.idSector))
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
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statsTemperatura.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.title}
              className="rounded-2xl border border-[#D8E5DF] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-2 text-3xl font-bold text-[#163832]">
                    {stat.value}
                  </h3>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bgColor}`}
                >
                  <Icon className={`h-6 w-6 ${stat.iconColor}`} />
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-500">{stat.description}</p>
            </article>
          );
        })}
      </section>

      <section className="rounded-2xl border border-[#D8E5DF] bg-white shadow-sm">
        <div className="border-b border-[#D8E5DF] px-6 pt-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Thermometer className="h-5 w-5 text-[#0F6B3D]" />

                <h2 className="text-lg font-bold text-[#163832]">
                  Módulo de temperatura
                </h2>
              </div>

              <p className="mt-1 text-sm text-gray-500">
                Registra mediciones y consulta el historial de monitoreo.
              </p>
            </div>

            <div className="flex rounded-xl bg-[#EFF8F5] p-1">
              <button
                type="button"
                onClick={() => setActiveTab(temperaturaTabs.registro)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  activeTab === temperaturaTabs.registro
                    ? "bg-white text-[#0F6B3D] shadow-sm"
                    : "text-gray-500 hover:text-[#0F6B3D]"
                }`}
              >
                <Activity className="h-4 w-4" />
                Registrar temperatura
              </button>

              <button
                type="button"
                onClick={() => setActiveTab(temperaturaTabs.historial)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  activeTab === temperaturaTabs.historial
                    ? "bg-white text-[#0F6B3D] shadow-sm"
                    : "text-gray-500 hover:text-[#0F6B3D]"
                }`}
              >
                <History className="h-4 w-4" />
                Historial
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          {activeTab === temperaturaTabs.registro ? (
            <form
              onSubmit={handleSubmit}
              className="grid gap-6 xl:grid-cols-[1fr_420px]"
            >
              <div className="space-y-6">
                <TemperaturaForm
                  formData={formData}
                  corralesOptions={corrales}
                  sectoresFiltrados={sectores}
                  onChange={handleChangeForm}
                  loadingCorrales={loadingCorrales}
                  loadingSectores={loadingSectores}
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

              <aside className="h-fit rounded-2xl border border-[#D8E5DF] bg-[#F8FCFA] p-5">
                <h3 className="text-base font-bold text-[#163832]">
                  Resumen del registro
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Verifica los datos antes de guardar la medición.
                </p>

                <div className="mt-5 space-y-3">
                  <ResumenItem label="Corral" value={corralSeleccionado} />

                  <ResumenItem label="Sector" value={sectorSeleccionado} />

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
            <HistorialTemperatura
              registros={registrosTemperatura}
              onViewDetail={setSelectedRegistro}
              onEdit={setEditingRegistro}
              loading={loadingTemperaturas}
            />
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
    <div className="rounded-xl border border-[#D8E5DF] bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className={`mt-1 text-sm font-bold ${valueClassName}`}>{value}</p>
    </div>
  );
}

export default TemperaturaPage;
