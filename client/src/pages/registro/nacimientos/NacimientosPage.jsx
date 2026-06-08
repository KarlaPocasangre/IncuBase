import { useEffect, useMemo, useState } from "react";
import CalculosNacimientoCard from "../../../components/nacimientos/CalculosNacimientoCard";
import RegistroNacimientoForm from "../../../components/nacimientos/RegistroNacimientoForm";
import { crearEclosion } from "../../../services/eclosiones.service";
import { obtenerNidos } from "../../../services/nidos.service";
import {
  showRegisterSuccess,
  showRegisterError,
  showNacimientoValidationErrors,
} from "../../../utils/alerts";
import {
  buildEclosionPayload,
  camposNeonatos,
  formatNidosParaSelect,
  getCalculosNacimiento,
  getFechaHoraLocalActual,
  initialNacimientoForm,
} from "./utils/nacimientos.helpers";

function NacimientosPage() {
  const [form, setForm] = useState(initialNacimientoForm);
  const [nidos, setNidos] = useState([]);

  const nidoSeleccionado = nidos.find(
    (nido) => String(nido.id) === String(form.nido),
  );

  const calculos = useMemo(() => {
    return getCalculosNacimiento(form, nidoSeleccionado);
  }, [form, nidoSeleccionado]);

  const totalCoincideConHuevos =
    !nidoSeleccionado || calculos.totalNacidos === calculos.huevos;

  useEffect(() => {
    const loadNidos = async () => {
      try {
        const data = await obtenerNidos();
        const nidosFormateados = formatNidosParaSelect(data);

        setNidos(nidosFormateados);
      } catch (error) {
        console.error("Error al cargar nidos:", error);
      }
    };

    loadNidos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (camposNeonatos.includes(name) && Number(value) < 0) {
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const limpiarFormulario = () => {
    setForm(initialNacimientoForm);
  };

  const validarCamposRequeridos = () => {
    const camposRequeridos = [
      { value: form.nido, label: "Nido" },
      { value: form.fechaEclosion, label: "Fecha y hora de eclosión" },
      { value: form.responsableLiberacion, label: "Responsable de liberación" },
      { value: form.condicionMarea, label: "Condición de la marea" },
      { value: form.vivosDentro, label: "Neonatos vivos dentro de la arena" },
      { value: form.vivosFuera, label: "Neonatos vivos fuera de la arena" },
      {
        value: form.muertosDentro,
        label: "Neonatos muertos dentro de la arena",
      },
      { value: form.muertosFuera, label: "Neonatos muertos fuera de la arena" },
    ];

    const camposVacios = camposRequeridos
      .filter((campo) => !String(campo.value || "").trim())
      .map((campo) => campo.label);

    if (camposVacios.length > 0) {
      showNacimientoValidationErrors({
        errors: camposVacios.map((campo) => `${campo} es obligatorio.`),
      });

      return false;
    }

    return true;
  };

  const validarFechas = () => {
    const ahora = new Date();
    const fechaEclosion = new Date(form.fechaEclosion);
    const fechaLiberacion = form.fechaLiberacion
      ? new Date(form.fechaLiberacion)
      : null;

    if (fechaEclosion > ahora) {
      showNacimientoValidationErrors({
        errors: ["La fecha y hora de eclosión no puede ser futura."],
      });

      return false;
    }

    if (fechaLiberacion && fechaLiberacion < fechaEclosion) {
      showNacimientoValidationErrors({
        errors: [
          "La fecha y hora de liberación no puede ser anterior a la fecha y hora de eclosión.",
        ],
      });

      return false;
    }

    return true;
  };

  const validarTotalHuevos = () => {
    if (!totalCoincideConHuevos) {
      showNacimientoValidationErrors({
        errors: [
          `El total de neonatos (${calculos.totalNacidos}) debe ser igual a la cantidad de huevos del nido (${calculos.huevos}).`,
        ],
      });

      return false;
    }

    return true;
  };

  const guardar = async (e) => {
    e?.preventDefault();

    if (!validarCamposRequeridos()) return;
    if (!validarFechas()) return;
    if (!validarTotalHuevos()) return;

    try {
      const payload = buildEclosionPayload(form);

      await crearEclosion(payload);

      await showRegisterSuccess({
        module: {
          label: "nacimiento",
          article: "El",
        },
      });

      window.location.reload();
    } catch (error) {
      showRegisterError({
        module: {
          label: "nacimiento",
          article: "El",
        },
      });

      console.error(
        "Error al registrar eclosión:",
        error.response?.data || error,
      );
    }
  };

  const fechaMaximaActual = getFechaHoraLocalActual();

  return (
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_360px]">
      <RegistroNacimientoForm
        form={form}
        nidos={nidos}
        fechaMaximaActual={fechaMaximaActual}
        onChange={handleChange}
        onSubmit={guardar}
      />

      <CalculosNacimientoCard
        calculos={calculos}
        nidoSeleccionado={nidoSeleccionado}
        totalCoincideConHuevos={totalCoincideConHuevos}
        onGuardar={guardar}
        onLimpiar={limpiarFormulario}
      />
    </section>
  );
}

export default NacimientosPage;
