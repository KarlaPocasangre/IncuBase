import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ClipboardCheck,
  Fence,
  MapPin,
  Hash,
  Shell,
} from "lucide-react";

import RegistroNidoForm from "../../../components/nidos/RegistroNidoForm";
import SeleccionPosicionCard from "../../../components/nidos/SeleccionPosicionCard";
import ProtocoloCorral from "../../../components/nidos/ProtocoloCorral";
import EmptyCorralesState from "../../../components/corrales/EmptyCorralesState";

import { obtenerCorrales } from "../../../services/corrales.service";
import {
  crearNidoRequest,
  obtenerNidosPorCorral,
} from "../../../services/nidos.service";

import { getEspeciesRequest } from "../../../services/catalogos.service";

import { buildNidoPayload } from "../../../utils/nidos.helpers";

import { ACTIONS } from "../../../constants/actions";
import { MODULES } from "../../../constants/modules";

import {
  showCrudSuccess,
  showCrudError,
  showInvalidDataAlert,
  showLoadDataError,
} from "../../../utils/alerts";

const initialForm = {
  especie: "",
  procedencia: "",
  largoCurvo: "",
  anchoCurvo: "",
  cantidadHuevos: "",
  profundidadNido: "",
  fechaDesove: "",
  fechaSiembra: "",
  corral: "",
  posicion: null,
};

const numericFields = [
  "largoCurvo",
  "anchoCurvo",
  "cantidadHuevos",
  "profundidadNido",
];

const integerFields = ["cantidadHuevos"];

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getArrayResponse(data, key) {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.[key])) return data[key];

  if (Array.isArray(data?.data?.[key])) return data.data[key];

  return [];
}

function validateNumericField(name, value) {
  if (!numericFields.includes(name)) return "";

  if (value === "") {
    if (name === "cantidadHuevos") {
      return "La cantidad de huevos es obligatoria.";
    }

    if (name === "profundidadNido") {
      return "La profundidad del nido es obligatoria.";
    }

    return "";
  }

  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) {
    return "Ingresa un número válido.";
  }

  if (numberValue < 0) {
    return "No se permiten números negativos.";
  }

  if (name === "cantidadHuevos" && numberValue <= 0) {
    return "La cantidad de huevos debe ser mayor que cero.";
  }

  if (name === "profundidadNido" && numberValue <= 0) {
    return "La profundidad del nido debe ser mayor que cero.";
  }

  if (integerFields.includes(name) && !Number.isInteger(numberValue)) {
    return "La cantidad de huevos debe ser un número entero.";
  }

  return "";
}

export default function RegistroNidosPage() {
  const [form, setForm] = useState(initialForm);
  const [resetGridKey, setResetGridKey] = useState(0);

  const [corrales, setCorrales] = useState([]);
  const [nidosCorral, setNidosCorral] = useState([]);
  const [especies, setEspecies] = useState([]);

  const corralesActivos = useMemo(() => {
    return corrales.filter((corral) => {
      const estado = normalizeText(
        corral.estado || corral.estado_corral?.nombre,
      );

      return estado === "activo";
    });
  }, [corrales]);

  const hayCorralesActivos = corralesActivos.length > 0;

  useEffect(() => {
    const loadCorrales = async () => {
      try {
        const data = await obtenerCorrales();

        const corralesData = getArrayResponse(data, "corrales");

        setCorrales(corralesData);

        const activos = corralesData.filter((corral) => {
          const estado = normalizeText(
            corral.estado || corral.estado_corral?.nombre,
          );

          return estado === "activo";
        });

        if (activos.length === 0) {
          setForm((prev) => ({
            ...prev,
            corral: "",
            posicion: null,
          }));

          setNidosCorral([]);
        }
      } catch (error) {
        console.error("Error al cargar corrales:", error);

        showLoadDataError({
          moduleName: "los corrales",
        });
      }
    };

    loadCorrales();
  }, []);

  useEffect(() => {
    const loadEspecies = async () => {
      try {
        const data = await getEspeciesRequest();

        const especiesData = getArrayResponse(data, "especies");

        setEspecies(especiesData);
      } catch (error) {
        console.error("Error al cargar especies:", error);

        showLoadDataError({
          moduleName: "las especies",
        });
      }
    };

    loadEspecies();
  }, []);

  useEffect(() => {
    const loadNidosCorral = async () => {
      if (!form.corral) {
        setNidosCorral([]);
        return;
      }

      const corralSeleccionado = corralesActivos.find(
        (corral) => String(corral.id_corral) === String(form.corral),
      );

      if (!corralSeleccionado) {
        setNidosCorral([]);
        return;
      }

      try {
        const data = await obtenerNidosPorCorral(form.corral);

        const nidosData = getArrayResponse(data, "nidos");

        setNidosCorral(nidosData);
      } catch (error) {
        console.error("Error al cargar nidos del corral:", error);

        setNidosCorral([]);
      }
    };

    loadNidosCorral();
  }, [form.corral, corralesActivos]);

  const getFilaLetra = (fila) => {
    const filas = {
      1: "A",
      2: "B",
      3: "C",
      4: "D",
      5: "E",
      6: "F",
    };

    return filas[fila] || fila;
  };

  const posicionesOcupadas = nidosCorral
    .filter((nido) => nido?.sector_corral)
    .map((nido) => ({
      fila: getFilaLetra(nido.sector_corral?.fila),
      col: Number(nido.sector_corral?.columna),
    }));

  const handleChange = (name, value) => {
    if (numericFields.includes(name)) {
      if (value === "") {
        setForm((prev) => ({
          ...prev,
          [name]: "",
        }));
        return;
      }

      const stringValue = String(value);

      if (
        stringValue.includes("-") ||
        stringValue.toLowerCase().includes("e") ||
        stringValue.includes("+")
      ) {
        return;
      }

      const numberValue = Number(value);

      if (Number.isNaN(numberValue) || numberValue < 0) {
        return;
      }

      if (integerFields.includes(name) && !Number.isInteger(numberValue)) {
        return;
      }
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "corral" ? { posicion: null } : {}),
    }));
  };

  const limpiarFormulario = () => {
    setForm(initialForm);
    setNidosCorral([]);
    setResetGridKey((prev) => prev + 1);
  };

  const validarDatosNumericos = () => {
    for (const field of numericFields) {
      const errorMessage = validateNumericField(field, form[field]);

      if (errorMessage) {
        const fieldLabels = {
          largoCurvo: "largo curvo",
          anchoCurvo: "ancho curvo",
          cantidadHuevos: "cantidad de huevos",
          profundidadNido: "profundidad del nido",
        };

        showInvalidDataAlert({
          text: `${fieldLabels[field]}: ${errorMessage}`,
        });

        return false;
      }
    }

    return true;
  };

  const validarFechas = () => {
    if (!form.fechaDesove) {
      showInvalidDataAlert({
        text: "Debes ingresar la fecha y hora del desove.",
      });
      return false;
    }

    if (!form.fechaSiembra) {
      showInvalidDataAlert({
        text: "Debes ingresar la fecha y hora de la siembra.",
      });
      return false;
    }

    const fechaDesove = new Date(form.fechaDesove);
    const fechaSiembra = new Date(form.fechaSiembra);

    if (Number.isNaN(fechaDesove.getTime())) {
      showInvalidDataAlert({
        text: "La fecha de desove no es válida.",
      });
      return false;
    }

    if (Number.isNaN(fechaSiembra.getTime())) {
      showInvalidDataAlert({
        text: "La fecha de siembra no es válida.",
      });
      return false;
    }

    if (fechaSiembra < fechaDesove) {
      showInvalidDataAlert({
        text: "La fecha de siembra no puede ser menor que la fecha de desove.",
      });
      return false;
    }

    return true;
  };

  const guardarRegistro = async () => {
    try {
      if (!form.especie) {
        showInvalidDataAlert({
          text: "Debes seleccionar la especie del nido.",
        });
        return;
      }

      if (!form.corral) {
        showInvalidDataAlert({
          text: "Debes seleccionar un corral antes de registrar el nido.",
        });
        return;
      }

      if (!form.posicion) {
        showInvalidDataAlert({
          text: "Debes seleccionar una posición disponible para el nido.",
        });
        return;
      }

      if (!validarDatosNumericos()) {
        return;
      }

      if (!validarFechas()) {
        return;
      }

      const corralSeleccionado = corralesActivos.find(
        (corral) => String(corral.id_corral) === String(form.corral),
      );

      if (!corralSeleccionado) {
        showInvalidDataAlert({
          text: "Solo puedes registrar nidos en corrales activos.",
        });
        return;
      }

      const payload = buildNidoPayload(form);

      await crearNidoRequest(payload);

      limpiarFormulario();

      showCrudSuccess({
        module: MODULES.NIDO,
        action: ACTIONS.REGISTER,
      });
    } catch (error) {
      console.error("Error al registrar nido:", error);

      showCrudError({
        module: MODULES.NIDO,
        action: ACTIONS.REGISTER,
      });
    }
  };

  return (
    <section className="w-full min-w-0 overflow-x-hidden space-y-4 sm:space-y-5">
      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] xl:gap-5">
        <div className="min-w-0">
          <RegistroNidoForm
            form={form}
            onChange={handleChange}
            especies={especies}
          />
        </div>

        <div className="min-w-0">
          {hayCorralesActivos ? (
            <SeleccionPosicionCard
              form={form}
              onChange={handleChange}
              onClear={limpiarFormulario}
              onSave={guardarRegistro}
              resetGridKey={resetGridKey}
              posicionesOcupadas={posicionesOcupadas}
              corrales={corralesActivos}
            />
          ) : (
            <EmptyCorralesState
              title="No hay corrales activos"
              description="Registra o activa un corral antes de seleccionar una posición para el nido."
            />
          )}
        </div>
      </div>

      <ResumenRegistroNido
        form={form}
        especies={especies}
        corrales={corrales}
      />

      <div className="min-w-0 overflow-hidden">
        <ProtocoloCorral />
      </div>
    </section>
  );
}

function ResumenRegistroNido({ form, especies = [], corrales = [] }) {
  const posicionSeleccionada = form.posicion
    ? `${form.posicion.fila}${String(form.posicion.col).padStart(2, "0")}`
    : "Sin seleccionar";

  const especieSeleccionada = especies.find(
    (especie) => String(especie.id_especie) === String(form.especie),
  );

  const corralSeleccionado = corrales.find(
    (corral) => String(corral.id_corral) === String(form.corral),
  );

  return (
    <section className="min-w-0 rounded-2xl border border-[#C9DDD8] bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex min-w-0 items-start gap-3">
        <ClipboardCheck className="mt-1 h-5 w-5 shrink-0 text-[#0F6B3D]" />

        <div className="min-w-0">
          <h2 className="text-base font-bold text-[#163832]">
            Resumen del registro
          </h2>

          <p className="text-sm leading-5 text-gray-500">
            Vista rápida de los datos principales antes de guardar.
          </p>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <ResumenItem
          icon={Shell}
          label="Especie"
          value={especieSeleccionada?.nombre_comun || "Sin seleccionar"}
        />

        <ResumenItem
          icon={Hash}
          label="Huevos"
          value={form.cantidadHuevos || "Sin dato"}
        />

        <ResumenItem
          icon={Fence}
          label="Corral"
          value={
            corralSeleccionado
              ? `${corralSeleccionado.codigo} - ${corralSeleccionado.ubicacion}`
              : "Sin seleccionar"
          }
        />

        <ResumenItem
          icon={MapPin}
          label="Posición"
          value={posicionSeleccionada}
        />

        <ResumenItem
          icon={CalendarDays}
          label="Fecha siembra"
          value={form.fechaSiembra || "Sin fecha"}
        />
      </div>
    </section>
  );
}

function ResumenItem({ icon: Icon, label, value }) {
  return (
    <article className="min-w-0 rounded-xl border border-[#D8E5DF] bg-[#F8FCFA] p-4">
      <div className="mb-2 flex min-w-0 items-center gap-2">
        <Icon className="h-4 w-4 shrink-0 text-[#0F6B3D]" />

        <p className="truncate text-xs font-semibold uppercase tracking-wide text-gray-400">
          {label}
        </p>
      </div>

      <p className="break-words text-sm font-bold text-[#163832]">{value}</p>
    </article>
  );
}
