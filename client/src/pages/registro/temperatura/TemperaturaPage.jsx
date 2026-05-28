import { useEffect, useMemo, useState } from "react";
import { Activity, History, Thermometer } from "lucide-react";

import TemperaturaForm from "../../../components/temperatura/TemperaturaForm";
import MedicionesTemperaturaCard from "../../../components/temperatura/MedicionesTemperaturaCard";
import HistorialTemperatura from "../../../components/temperatura/HistorialTemperatura";
import TemperaturaDetailModal from "../../../components/temperatura/TemperaturaDetailModal";
import SaveButton from "../../../components/common/SaveButton";
import ClearButton from "../../../components/common/ClearButton";

import { crearRegistroTemperatura } from "../../../services/temperaturas.service";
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
} from "../../../utils/alerts";

import {
  temperaturaTabs,
  temperaturaStats,
  registrosTemperaturaMock,
  getPromedioMediciones,
  getEstadoPorPromedio,
  formatEstadoTemperatura,
} from "./temperatura.config";

function TemperaturaPage() {
  const [activeTab, setActiveTab] = useState(temperaturaTabs.registro);
  const [selectedRegistro, setSelectedRegistro] = useState(null);

  const [corrales, setCorrales] = useState([]);
  const [sectores, setSectores] = useState([]);

  const [loading, setLoading] = useState(false);
  const [loadingCorrales, setLoadingCorrales] = useState(false);
  const [loadingSectores, setLoadingSectores] = useState(false);

  const [formData, setFormData] = useState({
    idCorral: "",
    idSector: "",
    fechaHoraMedicion: "",
    observaciones: "",
  });

  const [mediciones, setMediciones] = useState([
    {
      id: crypto.randomUUID(),
      profundidad: "",
      temperatura: "",
      orden: "Primera medición",
    },
  ]);

  useEffect(() => {
    const cargarCorrales = async () => {
      try {
        setLoadingCorrales(true);

        const data = await obtenerCorrales();

        const corralesData = data.corrales || [];

        const corralesFormateados = corralesData.map((corral) => ({
          id: corral.id || corral.id_corral,
          codigo: corral.codigo,
          ubicacion: corral.ubicacion,
          estado: corral.estado,
          tipo: corral.tipo,
        }));

        setCorrales(corralesFormateados);
      } catch (error) {
        console.error("Error al cargar corrales:", error);
        setCorrales([]);
      } finally {
        setLoadingCorrales(false);
      }
    };

    cargarCorrales();
  }, []);

  useEffect(() => {
    const cargarSectores = async () => {
      if (!formData.idCorral) {
        setSectores([]);
        return;
      }

      try {
        setLoadingSectores(true);

        const data = await obtenerSectoresPorCorral(formData.idCorral);

        const sectoresData = data.sectores || [];

        const sectoresFormateados = sectoresData.map((sector) => ({
          id: sector.id || sector.idSectorCorral,
          idSectorCorral: sector.idSectorCorral,
          idCorral: sector.idCorral,
          codigo: sector.codigo,
          fila: sector.fila,
          columna: sector.columna,
          descripcion: sector.descripcion,
          tieneNido: sector.tieneNido,
          nido: sector.nido,
        }));

        setSectores(sectoresFormateados);
      } catch (error) {
        console.error("Error al cargar sectores:", error);
        setSectores([]);
      } finally {
        setLoadingSectores(false);
      }
    };

    cargarSectores();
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
    if (mediciones.length === 1) return;

    setMediciones((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearForm = () => {
    setFormData({
      idCorral: "",
      idSector: "",
      fechaHoraMedicion: "",
      observaciones: "",
    });

    setSectores([]);

    setMediciones([
      {
        id: crypto.randomUUID(),
        profundidad: "",
        temperatura: "",
        orden: "Primera medición",
      },
    ]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const errorValidacion = validarFormularioTemperatura(formData, mediciones);

    if (errorValidacion) {
      showInvalidDataAlert(errorValidacion);
      return;
    }

    try {
      setLoading(true);

      const payload = buildTemperaturaPayload(formData, mediciones);

      await crearRegistroTemperatura(payload);

      await showRegisterSuccess(
        "Registro de temperatura guardado correctamente",
      );

      handleClearForm();
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Error al registrar la temperatura";

      showRegisterError(message);
    } finally {
      setLoading(false);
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
        {temperaturaStats.map((stat) => {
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
                    onClick={(event) => {
                      event.preventDefault();
                      handleClearForm();
                    }}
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
              registros={registrosTemperaturaMock}
              onViewDetail={setSelectedRegistro}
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
