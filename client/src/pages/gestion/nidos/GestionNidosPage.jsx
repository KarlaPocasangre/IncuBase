import { useEffect, useMemo, useState } from "react";

import ManagementPage from "../../../components/management/ManagementPage";
import { nidosConfig } from "../../../feature/nidos/nidos.config";

import {
  obtenerNidos,
  actualizarNidoRequest,
  anularNidoRequest,
} from "../../../services/nidos.service";

import { obtenerCorrales } from "../../../services/corrales.service";
import {
  getEspeciesRequest,
  getEstadosNidoRequest,
} from "../../../services/catalogos.service";

import {
  showLoadDataError,
  showConfirmAction,
  showCancelSuccess,
  showCancelError,
  showUpdateSuccess,
  showUpdateError,
} from "../../../utils/alerts";

const NIDOS_MODULE = {
  article: "El",
  label: "nido",
};

function getArrayResponse(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data?.[key])) return data.data[key];

  return [];
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function formatDate(dateString) {
  if (!dateString) return "";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function getEstadoNido(nido) {
  return nido.estado_nido?.nombre || "Sin estado";
}

function getSectorLabel(sector) {
  if (!sector) return "Sin sector";

  const filas = {
    1: "A",
    2: "B",
    3: "C",
    4: "D",
    5: "E",
    6: "F",
  };

  const fila = filas[sector.fila] || sector.fila;
  const columna = String(sector.columna || "").padStart(2, "0");

  return `${fila}-${columna}`;
}

function getUsuarioLabel(usuario) {
  if (!usuario) return "Sin usuario";

  const nombreCompleto = `${usuario.nombre || ""} ${
    usuario.apellido || ""
  }`.trim();

  if (nombreCompleto) return nombreCompleto;
  if (usuario.email) return usuario.email;

  return "Sin usuario";
}

function canAnularNido(nido) {
  const estado = normalizeText(nido.estado);

  return (
    estado !== "anulado" &&
    estado !== "eclosionado" &&
    estado !== "exhumado" &&
    !nido.raw?.eclosion &&
    !nido.raw?.exhumacion
  );
}

function getEditMode(nido) {
  const estado = normalizeText(nido.estado);

  if (estado === "anulado") {
    return "blocked";
  }

  if (estado === "eclosionado" || estado === "exhumado") {
    return "limited";
  }

  if (nido.raw?.eclosion || nido.raw?.exhumacion) {
    return "limited";
  }

  return "full";
}

function splitSector(sector) {
  const [fila, columna] = String(sector || "").split("-");

  return {
    fila: fila || "",
    columna: Number(columna || 0),
  };
}

function mapNido(nido) {
  const sector = getSectorLabel(nido.sector_corral);
  const corral = nido.sector_corral?.corral?.codigo || "Sin corral";
  const estado = getEstadoNido(nido);

  return {
    id: nido.id_nido,

    codigo: nido.codigo_nido,
    codigoNido: nido.codigo_nido,

    especie: nido.especie?.nombre_comun || "Sin especie",
    idEspecie: nido.id_especie,

    ubicacion: `${corral} / ${sector}`,

    corral,
    idCorral: nido.sector_corral?.id_corral,

    sector,

    cantidadHuevos: nido.cantidad_huevos,

    estado,

    fechaDesove: formatDate(nido.fecha_hora_desove),
    fechaDesoveRaw: nido.fecha_hora_desove,

    fechaSiembra: formatDate(nido.fecha_hora_siembra),
    fechaSiembraRaw: nido.fecha_hora_siembra,

    profundidadNido: nido.profundidad_nido,
    largoCaparazon: nido.largo_caparazon,
    anchoCaparazon: nido.ancho_caparazon,

    procedenciaExacta: nido.procedencia_exacta || "",

    registradoPor: getUsuarioLabel(nido.usuario),

    observaciones: nido.observaciones || "",

    canAnular: false,
    editMode: "full",

    especiesOptions: [],
    corralesOptions: [],
    nidosOptions: [],

    raw: nido,
  };
}

function GestionNidosPage() {
  const [nidos, setNidos] = useState([]);
  const [especies, setEspecies] = useState([]);
  const [corrales, setCorrales] = useState([]);
  const [estadosNido, setEstadosNido] = useState([]);
  const [loading, setLoading] = useState(false);

  const cargarDatos = async () => {
    try {
      setLoading(true);

      const [
        nidosResponse,
        especiesResponse,
        corralesResponse,
        estadosNidoResponse,
      ] = await Promise.all([
        obtenerNidos(),
        getEspeciesRequest(),
        obtenerCorrales(),
        getEstadosNidoRequest(),
      ]);

      const nidosData = getArrayResponse(nidosResponse, "nidos");
      const especiesData = getArrayResponse(especiesResponse, "especies");
      const corralesData = getArrayResponse(corralesResponse, "corrales");
      const estadosNidoData = getArrayResponse(
        estadosNidoResponse,
        "estadosNido",
      );

      const mappedNidosBase = nidosData.map(mapNido);

      const mappedNidos = mappedNidosBase.map((nido) => ({
        ...nido,
        canAnular: canAnularNido(nido),
        editMode: getEditMode(nido),
        especiesOptions: especiesData,
        corralesOptions: corralesData,
        nidosOptions: mappedNidosBase,
      }));

      setNidos(mappedNidos);
      setEspecies(especiesData);
      setCorrales(corralesData);
      setEstadosNido(estadosNidoData);
    } catch (error) {
      console.error("Error al cargar datos de nidos:", error);

      showLoadDataError({
        moduleName: "los nidos",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const stats = useMemo(() => {
    const total = nidos.length;

    const incubacion = nidos.filter(
      (nido) => nido.estado === "En incubación",
    ).length;

    const proximos = nidos.filter(
      (nido) => nido.estado === "Próximo a eclosión",
    ).length;

    const exhumados = nidos.filter((nido) => nido.estado === "Exhumado").length;

    return nidosConfig.stats.map((stat) => {
      if (stat.title === "Total de Nidos") {
        return {
          ...stat,
          value: total,
        };
      }

      if (stat.title === "En incubación") {
        return {
          ...stat,
          value: incubacion,
        };
      }

      if (stat.title === "Próximos a eclosión") {
        return {
          ...stat,
          value: proximos,
        };
      }

      if (stat.title === "Exhumados") {
        return {
          ...stat,
          value: exhumados,
        };
      }

      return stat;
    });
  }, [nidos]);

  const filters = useMemo(() => {
    return nidosConfig.filters.map((filter) => {
      if (filter.key === "especie") {
        return {
          ...filter,
          options: especies.map((especie) => ({
            value: especie.nombre_comun,
            label: especie.nombre_comun,
          })),
        };
      }

      if (filter.key === "estado") {
        return {
          ...filter,
          options: estadosNido.map((estado) => ({
            value: estado.nombre,
            label: estado.nombre,
          })),
        };
      }

      if (filter.key === "corral") {
        return {
          ...filter,
          options: corrales.map((corral) => ({
            value: corral.codigo,
            label: corral.codigo,
          })),
        };
      }

      return filter;
    });
  }, [especies, corrales, estadosNido]);

  const config = useMemo(() => {
    return {
      ...nidosConfig,
      data: [],
      stats,
      filters,
    };
  }, [stats, filters]);

  const buildUpdatePayload = (nidoActualizado) => {
    const editMode = nidoActualizado.editMode || getEditMode(nidoActualizado);

    if (editMode === "limited") {
      return {
        procedenciaExacta: nidoActualizado.procedenciaExacta || "",
        largoCaparazon: nidoActualizado.largoCaparazon || "",
        anchoCaparazon: nidoActualizado.anchoCaparazon || "",
      };
    }

    const { fila, columna } = splitSector(nidoActualizado.sector);

    return {
      idEspecie: Number(
        nidoActualizado.idEspecie || nidoActualizado.raw?.id_especie,
      ),
      idCorral: Number(
        nidoActualizado.idCorral ||
          nidoActualizado.raw?.sector_corral?.id_corral,
      ),
      fila,
      columna,
      fechaHoraDesove:
        nidoActualizado.fechaDesoveRaw || nidoActualizado.fechaDesove,
      fechaHoraSiembra:
        nidoActualizado.fechaSiembraRaw || nidoActualizado.fechaSiembra,
      cantidadHuevos: Number(nidoActualizado.cantidadHuevos),
      profundidadNido: Number(nidoActualizado.profundidadNido),
      largoCaparazon: nidoActualizado.largoCaparazon || "",
      anchoCaparazon: nidoActualizado.anchoCaparazon || "",
      procedenciaExacta: nidoActualizado.procedenciaExacta || "",
    };
  };

  const handleSave = async (nidoActualizado) => {
    try {
      if (nidoActualizado.editMode === "blocked") {
        throw new Error("No se puede editar un nido anulado.");
      }

      const payload = buildUpdatePayload(nidoActualizado);

      await actualizarNidoRequest(nidoActualizado.id, payload);
      await cargarDatos();

      showUpdateSuccess({
        module: NIDOS_MODULE,
      });
    } catch (error) {
      console.error("Error al actualizar nido:", error);

      showUpdateError({
        module: NIDOS_MODULE,
        message:
          error.response?.data?.message ||
          error.message ||
          "No se pudo actualizar el nido.",
      });
    }
  };

  const handleDelete = async (nido) => {
    if (!nido.canAnular) {
      showCancelError({
        module: NIDOS_MODULE,
        message: "Este nido no puede anularse por su estado actual.",
      });

      return;
    }

    const result = await showConfirmAction({
      title: "¿Anular nido?",
      text: `Se cambiará el estado de ${nido.codigoNido} a Anulado. No se eliminará del historial del sistema.`,
      confirmButtonText: "Sí, anular",
      cancelButtonText: "Cancelar",
      icon: "warning",
    });

    if (!result.isConfirmed) return;

    try {
      await anularNidoRequest(nido.id);
      await cargarDatos();

      showCancelSuccess({
        module: NIDOS_MODULE,
      });
    } catch (error) {
      console.error("Error al anular nido:", error);

      showCancelError({
        module: NIDOS_MODULE,
        message:
          error.response?.data?.message ||
          "No se pudo anular el nido seleccionado.",
      });
    }
  };

  return (
    <ManagementPage
      config={config}
      data={nidos}
      loading={loading}
      onSave={handleSave}
      onUpdate={handleSave}
      onDelete={handleDelete}
    />
  );
}

export default GestionNidosPage;
