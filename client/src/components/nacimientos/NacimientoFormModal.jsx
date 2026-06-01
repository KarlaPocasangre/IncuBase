import { useEffect, useMemo, useState } from "react";

import BaseModal from "../common/BaseModal";
import ModalActions from "../common/ModalActions";
import ModalButton from "../common/ModalButton";
import DateTimeInput from "../common/DateTimeInput";

import { getCondicionesMareaRequest } from "../../services/catalogos.service";

import {
  showNacimientoValidationErrors,
  showRegisterError,
  showRegisterSuccess,
  showUpdateError,
  showUpdateSuccess,
} from "../../utils/alerts";

import { MODULES } from "../../constants/modules";

function getCurrentDatetimeLocal() {
  const now = new Date();
  const timezoneOffset = now.getTimezoneOffset() * 60000;
  const localDate = new Date(now.getTime() - timezoneOffset);

  return localDate.toISOString().slice(0, 16);
}

function formatDateForInput(dateString) {
  if (!dateString) return "";

  const date = new Date(dateString);

  if (!Number.isNaN(date.getTime())) {
    const timezoneOffset = date.getTimezoneOffset() * 60000;
    const localDate = new Date(date.getTime() - timezoneOffset);

    return localDate.toISOString().slice(0, 16);
  }

  return String(dateString).replace(" ", "T").slice(0, 16);
}

function formatDateForTable(dateString) {
  if (!dateString) return "";

  return String(dateString).replace("T", " ");
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function toNumber(value) {
  if (value === "" || value === null || value === undefined) return 0;

  return Number(value);
}

function isValidDate(value) {
  if (!value) return false;

  const date = new Date(value);

  return !Number.isNaN(date.getTime());
}

function validateNonNegativeInteger(value, label, errors) {
  const numberValue = toNumber(value);

  if (Number.isNaN(numberValue)) {
    errors.push(`${label} debe ser numérico.`);
    return 0;
  }

  if (!Number.isInteger(numberValue)) {
    errors.push(`${label} debe ser un número entero.`);
    return numberValue;
  }

  if (numberValue < 0) {
    errors.push(`${label} no puede ser negativo.`);
    return numberValue;
  }

  return numberValue;
}

function getCantidadHuevos(nacimiento) {
  return Number(
    nacimiento?.raw?.nido?.cantidad_huevos ||
      nacimiento?.nidoData?.cantidad_huevos ||
      nacimiento?.cantidadHuevos ||
      0,
  );
}

function getInitialCondicionMarea(nacimiento) {
  return (
    nacimiento?.raw?.id_condicion_marea ||
    nacimiento?.raw?.condicion_marea?.id_condicion_marea ||
    nacimiento?.idCondicionMarea ||
    ""
  );
}

function getInitialMareaNombre(nacimiento) {
  return nacimiento?.raw?.condicion_marea?.nombre || nacimiento?.marea || "";
}

function buildInitialForm(nacimiento) {
  return {
    nido: nacimiento?.nido || nacimiento?.raw?.nido?.codigo_nido || "",

    fechaEclosion: formatDateForInput(
      nacimiento?.raw?.fecha_hora_eclosion ||
        nacimiento?.fechaEclosionRaw ||
        nacimiento?.fechaEclosion,
    ),

    fechaLiberacion: formatDateForInput(
      nacimiento?.raw?.fecha_hora_liberacion ||
        nacimiento?.fechaLiberacionRaw ||
        nacimiento?.fechaLiberacion,
    ),

    responsable:
      nacimiento?.raw?.responsable_liberacion ||
      nacimiento?.responsableLiberacion ||
      nacimiento?.responsable ||
      "",

    idCondicionMarea: getInitialCondicionMarea(nacimiento),
    marea: getInitialMareaNombre(nacimiento),

    vivosFueraArena:
      nacimiento?.raw?.neonatos_vivos_fuera_arena ??
      nacimiento?.vivosFueraArena ??
      nacimiento?.neonatosVivosFueraArena ??
      "",

    muertosFueraArena:
      nacimiento?.raw?.neonatos_muertos_fuera_arena ??
      nacimiento?.muertosFueraArena ??
      nacimiento?.neonatosMuertosFueraArena ??
      "",

    vivosDentroArena:
      nacimiento?.raw?.neonatos_vivos_dentro_arena ??
      nacimiento?.vivosDentroArena ??
      nacimiento?.neonatosVivosDentroArena ??
      "",

    muertosDentroArena:
      nacimiento?.raw?.neonatos_muertos_dentro_arena ??
      nacimiento?.muertosDentroArena ??
      nacimiento?.neonatosMuertosDentroArena ??
      "",

    observaciones:
      nacimiento?.raw?.observaciones || nacimiento?.observaciones || "",
  };
}

function validateForm(form, nacimiento) {
  const errors = [];
  const now = new Date();

  if (!form.fechaEclosion) {
    errors.push("La fecha de eclosión es obligatoria.");
  }

  if (form.fechaEclosion && !isValidDate(form.fechaEclosion)) {
    errors.push("La fecha de eclosión no es válida.");
  }

  if (form.fechaLiberacion && !isValidDate(form.fechaLiberacion)) {
    errors.push("La fecha de liberación no es válida.");
  }

  const fechaEclosion = form.fechaEclosion
    ? new Date(form.fechaEclosion)
    : null;

  const fechaLiberacion = form.fechaLiberacion
    ? new Date(form.fechaLiberacion)
    : null;

  if (fechaEclosion && fechaEclosion > now) {
    errors.push("La fecha de eclosión no puede ser futura.");
  }

  if (fechaLiberacion && fechaLiberacion > now) {
    errors.push("La fecha de liberación no puede ser futura.");
  }

  if (fechaEclosion && fechaLiberacion && fechaEclosion > fechaLiberacion) {
    errors.push(
      "La fecha de eclosión no puede ser mayor que la fecha de liberación.",
    );
  }

  if (!form.idCondicionMarea) {
    errors.push("Debe seleccionar una condición de marea.");
  }

  const responsable = String(form.responsable || "").trim();

  if (form.fechaLiberacion && !responsable) {
    errors.push(
      "Debe indicar el responsable de liberación cuando hay fecha de liberación.",
    );
  }

  if (!form.fechaLiberacion && responsable) {
    errors.push(
      "Debe indicar la fecha de liberación cuando hay responsable de liberación.",
    );
  }

  const vivosFueraArena = validateNonNegativeInteger(
    form.vivosFueraArena,
    "Neonatos vivos fuera de la arena",
    errors,
  );

  const muertosFueraArena = validateNonNegativeInteger(
    form.muertosFueraArena,
    "Neonatos muertos fuera de la arena",
    errors,
  );

  const vivosDentroArena = validateNonNegativeInteger(
    form.vivosDentroArena,
    "Neonatos vivos dentro de la arena",
    errors,
  );

  const muertosDentroArena = validateNonNegativeInteger(
    form.muertosDentroArena,
    "Neonatos muertos dentro de la arena",
    errors,
  );

  const totalNeonatos =
    vivosFueraArena + muertosFueraArena + vivosDentroArena + muertosDentroArena;

  if (totalNeonatos <= 0) {
    errors.push("Debe registrar al menos un neonato vivo o muerto.");
  }

  const cantidadHuevos = getCantidadHuevos(nacimiento);

  if (cantidadHuevos > 0 && totalNeonatos !== cantidadHuevos) {
    errors.push(
      `El total de neonatos (${totalNeonatos}) debe ser igual a la cantidad de huevos del nido (${cantidadHuevos}).`,
    );
  }

  if (String(form.observaciones || "").trim().length > 1000) {
    errors.push("Las observaciones no pueden superar los 1000 caracteres.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    vivosFueraArena,
    muertosFueraArena,
    vivosDentroArena,
    muertosDentroArena,
    totalNeonatos,
    cantidadHuevos,
  };
}

const initialForm = {
  nido: "",
  fechaEclosion: "",
  fechaLiberacion: "",
  responsable: "",
  idCondicionMarea: "",
  marea: "",
  vivosFueraArena: "",
  muertosFueraArena: "",
  vivosDentroArena: "",
  muertosDentroArena: "",
  observaciones: "",
};

const inputClass =
  "h-[43px] w-full rounded-lg border border-[#D7E4E1] bg-[#F8FCFA] px-4 text-[13px] text-slate-600 outline-none shadow-sm transition focus:border-[#2F9A78] focus:ring-2 focus:ring-[#2F9A78]/20";

const disabledInputClass =
  "cursor-not-allowed border-[#D7E4E1] bg-slate-100 text-slate-500 opacity-80";

const numberInputClass =
  "h-12 w-[58px] rounded-lg border border-[#D7E4E1] bg-[#F8FCFA] px-2 text-center text-[13px] text-slate-600 outline-none shadow-sm transition focus:border-[#2F9A78] focus:ring-2 focus:ring-[#2F9A78]/20";

const textareaClass =
  "h-[118px] w-full resize-none rounded-lg border border-[#D7E4E1] bg-[#F8FCFA] p-4 text-[13px] text-slate-600 outline-none shadow-sm transition placeholder:text-slate-400 focus:border-[#2F9A78] focus:ring-2 focus:ring-[#2F9A78]/20";

function NacimientoFormModal({
  open,
  mode = "add",
  nacimiento,
  item,
  onClose,
  onSave,
}) {
  const currentNacimiento = useMemo(
    () => nacimiento || item,
    [nacimiento, item],
  );

  const isEdit = mode === "edit";

  const [form, setForm] = useState(initialForm);
  const [condicionesMarea, setCondicionesMarea] = useState([]);
  const [loadingMareas, setLoadingMareas] = useState(false);
  const [saving, setSaving] = useState(false);

  const maxDate = getCurrentDatetimeLocal();

  const cantidadHuevos = getCantidadHuevos(currentNacimiento);

  const totalIngresado = useMemo(() => {
    return (
      toNumber(form.vivosFueraArena) +
      toNumber(form.muertosFueraArena) +
      toNumber(form.vivosDentroArena) +
      toNumber(form.muertosDentroArena)
    );
  }, [
    form.vivosFueraArena,
    form.muertosFueraArena,
    form.vivosDentroArena,
    form.muertosDentroArena,
  ]);

  useEffect(() => {
    async function cargarCondicionesMarea() {
      try {
        setLoadingMareas(true);

        const data = await getCondicionesMareaRequest();

        setCondicionesMarea(data || []);
      } catch (error) {
        console.error("Error cargando condiciones de marea:", error);
        setCondicionesMarea([]);
      } finally {
        setLoadingMareas(false);
      }
    }

    if (open) {
      cargarCondicionesMarea();
    }
  }, [open]);

  useEffect(() => {
    if (open && currentNacimiento && isEdit) {
      setForm(buildInitialForm(currentNacimiento));
      return;
    }

    if (open && !isEdit) {
      setForm(initialForm);
    }
  }, [open, currentNacimiento, isEdit]);

  useEffect(() => {
    if (!open || !form.marea || form.idCondicionMarea) return;

    const mareaEncontrada = condicionesMarea.find((marea) => {
      return normalizeText(marea.nombre) === normalizeText(form.marea);
    });

    if (!mareaEncontrada) return;

    setForm((prev) => ({
      ...prev,
      idCondicionMarea: String(mareaEncontrada.id_condicion_marea),
      marea: mareaEncontrada.nombre,
    }));
  }, [open, condicionesMarea, form.marea, form.idCondicionMarea]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMareaChange = (event) => {
    const idCondicionMarea = event.target.value;

    const mareaSeleccionada = condicionesMarea.find((marea) => {
      return String(marea.id_condicion_marea) === String(idCondicionMarea);
    });

    setForm((prev) => ({
      ...prev,
      idCondicionMarea,
      marea: mareaSeleccionada?.nombre || "",
    }));
  };

  const handleNumberChange = (event) => {
    const { name, value } = event.target;

    if (value === "") {
      setForm((prev) => ({
        ...prev,
        [name]: "",
      }));
      return;
    }

    const numberValue = Number(value);

    if (Number.isNaN(numberValue)) return;
    if (numberValue < 0) return;
    if (!Number.isInteger(numberValue)) return;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validation = validateForm(form, currentNacimiento);

    if (!validation.isValid) {
      showNacimientoValidationErrors({
        errors: validation.errors,
      });
      return;
    }

    const vivos = validation.vivosFueraArena + validation.vivosDentroArena;
    const muertos =
      validation.muertosFueraArena + validation.muertosDentroArena;

    const payload = {
      ...currentNacimiento,
      ...form,

      id: currentNacimiento?.id || currentNacimiento?.idEclosion || Date.now(),
      idEclosion: currentNacimiento?.idEclosion || currentNacimiento?.id,

      ...(isEdit
        ? {}
        : {
            idNido:
              currentNacimiento?.idNido || currentNacimiento?.raw?.id_nido,
          }),

      nido: form.nido,

      fechaEclosion: formatDateForTable(form.fechaEclosion),
      fechaLiberacion: formatDateForTable(form.fechaLiberacion),

      fechaHoraEclosion: form.fechaEclosion,
      fechaHoraLiberacion: form.fechaLiberacion || null,

      responsable: form.responsable.trim(),
      responsableLiberacion: form.responsable.trim(),

      idCondicionMarea: Number(form.idCondicionMarea),
      marea: form.marea,

      vivos,
      muertos,

      vivosFueraArena: validation.vivosFueraArena,
      muertosFueraArena: validation.muertosFueraArena,
      vivosDentroArena: validation.vivosDentroArena,
      muertosDentroArena: validation.muertosDentroArena,

      neonatosVivosFueraArena: validation.vivosFueraArena,
      neonatosMuertosFueraArena: validation.muertosFueraArena,
      neonatosVivosDentroArena: validation.vivosDentroArena,
      neonatosMuertosDentroArena: validation.muertosDentroArena,

      observaciones: form.observaciones.trim(),
    };

    try {
      setSaving(true);

      await onSave(payload);

      if (isEdit) {
        showUpdateSuccess({
          module: MODULES.ECLOSION,
        });
      } else {
        showRegisterSuccess({
          module: MODULES.ECLOSION,
        });
      }

      onClose?.();
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "No se pudo guardar el nacimiento.";

      if (isEdit) {
        showUpdateError({
          module: MODULES.ECLOSION,
          message,
        });
      } else {
        showRegisterError({
          module: MODULES.ECLOSION,
          message,
        });
      }

      console.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={isEdit ? "Editar Nacimiento" : "Registrar Nacimiento"}
      subtitle={
        isEdit
          ? "Edita únicamente los datos operativos del nacimiento. El nido asociado no puede cambiarse."
          : "Ingresa los datos del nacimiento"
      }
      maxWidth="max-w-[540px]"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {isEdit && (
          <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-[13px] font-medium text-orange-700">
            Este registro ya pertenece a un nido. Por historial, el nido no se
            puede modificar.
          </div>
        )}

        <Field label="Nido">
          <input
            name="nido"
            value={form.nido}
            onChange={isEdit ? undefined : handleChange}
            placeholder="Código del nido"
            className={`${inputClass} ${isEdit ? disabledInputClass : ""}`}
            disabled={isEdit}
            required
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DateTimeInput
            label="Fecha de eclosión"
            name="fechaEclosion"
            value={form.fechaEclosion}
            onChange={handleChange}
            max={maxDate}
            required
          />

          <DateTimeInput
            label="Fecha de liberación"
            name="fechaLiberacion"
            value={form.fechaLiberacion}
            onChange={handleChange}
            min={form.fechaEclosion || undefined}
            max={maxDate}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_170px]">
          <Field label="Responsable de liberación">
            <input
              name="responsable"
              value={form.responsable}
              onChange={handleChange}
              placeholder="Nombre del responsable"
              className={inputClass}
            />
          </Field>

          <Field label="Condición de marea">
            <select
              name="idCondicionMarea"
              value={form.idCondicionMarea}
              onChange={handleMareaChange}
              className={inputClass}
              required
              disabled={loadingMareas}
            >
              <option value="">
                {loadingMareas ? "Cargando..." : "Selecciona una condición"}
              </option>

              {condicionesMarea.map((marea) => (
                <option
                  key={marea.id_condicion_marea}
                  value={marea.id_condicion_marea}
                >
                  {marea.nombre}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <section className="rounded-xl border border-[#DDEBE7] bg-[#F8FCFA] p-4">
          <div className="mb-3 rounded-lg border border-[#CFE6DE] bg-white px-3 py-2 text-[12px] font-semibold text-[#0F5132]">
            Huevos registrados del nido: {cantidadHuevos || "Sin dato"} · Total
            ingresado: {totalIngresado}
          </div>

          <NumberRow
            label="Neonatos vivos fuera de la arena:"
            name="vivosFueraArena"
            value={form.vivosFueraArena}
            onChange={handleNumberChange}
          />

          <NumberRow
            label="Neonatos muertos fuera de la arena:"
            name="muertosFueraArena"
            value={form.muertosFueraArena}
            onChange={handleNumberChange}
          />

          <NumberRow
            label="Neonatos vivos dentro de la arena:"
            name="vivosDentroArena"
            value={form.vivosDentroArena}
            onChange={handleNumberChange}
          />

          <NumberRow
            label="Neonatos muertos dentro de la arena:"
            name="muertosDentroArena"
            value={form.muertosDentroArena}
            onChange={handleNumberChange}
          />
        </section>

        <Field label="Observaciones">
          <textarea
            name="observaciones"
            value={form.observaciones}
            onChange={handleChange}
            placeholder="Comentarios adicionales sobre el nacimiento..."
            maxLength={1000}
            className={textareaClass}
          />

          <span className="mt-1 block text-right text-[11px] text-slate-400">
            {form.observaciones.length}/1000
          </span>
        </Field>

        <ModalActions className="pt-3">
          <ModalButton
            variant="cancel"
            size="sm"
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </ModalButton>

          <ModalButton
            variant={isEdit ? "update" : "add"}
            size="sm"
            type="submit"
            disabled={saving}
          >
            {saving
              ? "Guardando..."
              : isEdit
                ? "Actualizar Registro"
                : "Guardar Registro"}
          </ModalButton>
        </ModalActions>
      </form>
    </BaseModal>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[13px] font-semibold text-[#10231F]">
        {label}
      </span>

      {children}
    </label>
  );
}

function NumberRow({ label, name, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-[13px] font-semibold text-[#10231F]">{label}</span>

      <input
        type="number"
        min="0"
        step="1"
        name={name}
        value={value}
        onChange={onChange}
        className={numberInputClass}
        required
      />
    </div>
  );
}

export default NacimientoFormModal;
