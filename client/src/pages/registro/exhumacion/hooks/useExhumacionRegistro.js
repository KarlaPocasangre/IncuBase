import { useEffect, useMemo, useState } from "react";

import { obtenerNidos } from "../../../../services/nidos.service";
import { crearExhumacion } from "../../../../services/exhumaciones.service";
import { getTiposDepredadorRequest } from "../../../../services/catalogos.service";

import {
  showRegisterError,
  showRegisterSuccess,
  showValidationErrors,
} from "../../../../utils/alerts";

import {
  buildExhumacionPayload,
  camposNumericosExhumacion,
  formatNidosEclosionadosParaSelect,
  getFechaHoraLocalActual,
  getResumenExhumacion,
  initialExhumacionForm,
} from "../utils/exhumacion.helpers";

export function useExhumacionRegistro() {
  const [form, setForm] = useState(initialExhumacionForm);
  const [nidos, setNidos] = useState([]);
  const [tiposDepredador, setTiposDepredador] = useState([]);

  const nidoSeleccionado = nidos.find((nido) => nido.id === form.nido);

  const resumen = useMemo(() => {
    return getResumenExhumacion(form, nidoSeleccionado);
  }, [form, nidoSeleccionado]);

  const fechaMaximaActual = getFechaHoraLocalActual();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [dataNidos, dataTiposDepredador] = await Promise.all([
          obtenerNidos(),
          getTiposDepredadorRequest(),
        ]);

        setNidos(formatNidosEclosionadosParaSelect(dataNidos));

        const tipos =
          dataTiposDepredador?.tiposDepredador ||
          dataTiposDepredador?.tipos_depredador ||
          dataTiposDepredador?.data ||
          dataTiposDepredador ||
          [];

        setTiposDepredador(tipos);
      } catch (error) {
        console.error("Error al cargar datos de exhumación:", error);
      }
    };

    loadData();
  }, []);

  const handleChange = (name, value) => {
    if (camposNumericosExhumacion.includes(name) && Number(value) < 0) {
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "evidenciaDepredacion" && value === "no"
        ? { tipoDepredador: "" }
        : {}),
    }));
  };

  const limpiarFormulario = () => {
    setForm(initialExhumacionForm);
  };

  const validarCamposRequeridos = () => {
    const camposRequeridos = [
      { value: form.nido, label: "Nido" },
      { value: form.fechaExhumacion, label: "Fecha y hora de exhumación" },
      { value: form.huevosSinEmbrion, label: "Huevos sin embrión" },
      { value: form.embrionesMuertos, label: "Embriones muertos" },
      { value: form.huevosNoEclosionados, label: "Huevos no eclosionados" },
      { value: form.neonatosMuertosNido, label: "Neonatos muertos en nido" },
      { value: form.totalEclosiones, label: "Cascarones eclosionados" },
      { value: form.evidenciaDepredacion, label: "Evidencia de depredación" },
    ];

    if (form.evidenciaDepredacion === "si") {
      camposRequeridos.push({
        value: form.tipoDepredador,
        label: "Tipo de depredador",
      });
    }

    const camposVacios = camposRequeridos
      .filter((campo) => !String(campo.value || "").trim())
      .map((campo) => campo.label);

    if (camposVacios.length > 0) {
      showValidationErrors({
        title: "Campos obligatorios incompletos",
        errors: camposVacios.map((campo) => `${campo} es obligatorio.`),
      });

      return false;
    }

    return true;
  };

  const validarFecha = () => {
    const fechaExhumacion = new Date(form.fechaExhumacion);
    const ahora = new Date();

    if (fechaExhumacion > ahora) {
      showValidationErrors({
        title: "Fecha inválida",
        errors: ["La fecha y hora de exhumación no puede ser futura."],
      });

      return false;
    }

    return true;
  };

  const validarTotales = () => {
    const totalEtapas =
      Number(form.huevosSinEmbrion || 0) +
      Number(form.embrionesMuertos || 0) +
      Number(form.huevosNoEclosionados || 0) +
      Number(form.neonatosMuertosNido || 0);

    const totalCascarones = Number(form.totalEclosiones || 0);
    const huevosIniciales = Number(nidoSeleccionado?.huevosIniciales || 0);

    if (totalEtapas + totalCascarones !== huevosIniciales) {
      showValidationErrors({
        title: "Datos inconsistentes",
        errors: [
          `La suma total debe coincidir con los huevos iniciales del nido (${huevosIniciales}).`,
        ],
      });

      return false;
    }

    return true;
  };

  const guardarExhumacion = async () => {
    if (!validarCamposRequeridos()) return;
    if (!validarFecha()) return;
    if (!validarTotales()) return;

    try {
      await crearExhumacion(buildExhumacionPayload(form));

      await showRegisterSuccess({
        module: {
          label: "exhumación",
          article: "La",
        },
      });

      window.location.reload();
    } catch (error) {
      showRegisterError({
        module: {
          label: "exhumación",
          article: "La",
        },
      });

      console.error(
        "Error al registrar exhumación:",
        error.response?.data || error,
      );
    }
  };

  return {
    form,
    nidos,
    tiposDepredador,
    nidoSeleccionado,
    resumen,
    fechaMaximaActual,
    handleChange,
    limpiarFormulario,
    guardarExhumacion,
  };
}
