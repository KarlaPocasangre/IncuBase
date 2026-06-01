import { useEffect, useMemo, useState } from "react";

import BaseModal from "../common/BaseModal";
import ModalActions from "../common/ModalActions";
import ModalButton from "../common/ModalButton";
import DateTimeInput from "../common/DateTimeInput";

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

function toNumber(value) {
  if (value === "" || value === null || value === undefined) return 0;

  return Number(value);
}

function getInitialTipoDepredador(exhumacion) {
  return (
    exhumacion?.tipoDepredador ||
    exhumacion?.raw?.tipo_depredador?.nombre ||
    exhumacion?.depredacion ||
    "Sin depredación"
  );
}

function getInitialIdTipoDepredador(exhumacion) {
  return (
    exhumacion?.idTipoDepredador ||
    exhumacion?.raw?.id_tipo_depredador ||
    exhumacion?.raw?.tipo_depredador?.id_tipo_depredador ||
    ""
  );
}

function buildInitialForm(exhumacion) {
  const tipoDepredador = getInitialTipoDepredador(exhumacion);

  const evidenciaDepredacion =
    exhumacion?.evidenciaDepredacion ??
    exhumacion?.raw?.evidencia_depredacion ??
    tipoDepredador !== "Sin depredación";

  return {
    nido: exhumacion?.nido || exhumacion?.raw?.nido?.codigo_nido || "",

    fechaExhumacion: formatDateForInput(
      exhumacion?.fechaExhumacionRaw ||
        exhumacion?.fechaHoraExhumacion ||
        exhumacion?.raw?.fecha_hora_exhumacion ||
        exhumacion?.fechaExhumacion,
    ),

    responsable: exhumacion?.responsable || "",

    eclosionados:
      exhumacion?.eclosionados ??
      exhumacion?.raw?.cascarones_eclosionados ??
      "",

    huevosSinEmbrion:
      exhumacion?.huevosSinEmbrion ?? exhumacion?.raw?.huevos_sin_embrion ?? "",

    embrionesMuertos:
      exhumacion?.embrionesMuertos ?? exhumacion?.raw?.embriones_muertos ?? "",

    noEclosionados:
      exhumacion?.noEclosionados ??
      exhumacion?.raw?.huevos_no_eclosionados ??
      "",

    neonatosMuertosEnNido:
      exhumacion?.neonatosMuertosEnNido ??
      exhumacion?.raw?.neonatos_muertos_en_nido ??
      "",

    evidenciaDepredacion,

    tipoDepredador: evidenciaDepredacion ? tipoDepredador : "Sin depredación",

    idTipoDepredador: evidenciaDepredacion
      ? String(getInitialIdTipoDepredador(exhumacion) || "")
      : "",

    observaciones:
      exhumacion?.observaciones || exhumacion?.raw?.observaciones || "",
  };
}

const initialForm = {
  nido: "",
  fechaExhumacion: "",
  responsable: "",
  eclosionados: "",
  huevosSinEmbrion: "",
  embrionesMuertos: "",
  noEclosionados: "",
  neonatosMuertosEnNido: "",
  evidenciaDepredacion: false,
  tipoDepredador: "Sin depredación",
  idTipoDepredador: "",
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

function ExhumacionFormModal({
  open,
  mode = "add",
  exhumacion,
  item,
  onClose,
  onSave,
}) {
  const currentExhumacion = useMemo(
    () => exhumacion || item,
    [exhumacion, item],
  );

  const isEdit = mode === "edit";

  const tiposDepredadorOptions =
    currentExhumacion?.tiposDepredadorOptions || [];

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && currentExhumacion && isEdit) {
      setForm(buildInitialForm(currentExhumacion));
      return;
    }

    if (open && !isEdit) {
      setForm(initialForm);
    }
  }, [open, currentExhumacion, isEdit]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((prev) => {
      const nextForm = {
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      };

      if (name === "evidenciaDepredacion" && !checked) {
        nextForm.tipoDepredador = "Sin depredación";
        nextForm.idTipoDepredador = "";
      }

      if (name === "evidenciaDepredacion" && checked) {
        const currentId = getInitialIdTipoDepredador(currentExhumacion);
        const currentTipo = getInitialTipoDepredador(currentExhumacion);

        nextForm.idTipoDepredador = currentId ? String(currentId) : "";
        nextForm.tipoDepredador =
          currentTipo === "Sin depredación" ? "" : currentTipo;
      }

      if (name === "idTipoDepredador") {
        const depredadorSeleccionado = tiposDepredadorOptions.find(
          (depredador) => String(depredador.value) === String(value),
        );

        nextForm.tipoDepredador = depredadorSeleccionado?.label || "";
      }

      return nextForm;
    });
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

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const tipoDepredador = form.evidenciaDepredacion
      ? form.tipoDepredador
      : "Sin depredación";

    const payload = {
      ...currentExhumacion,

      id: currentExhumacion?.id || currentExhumacion?.idExhumacion,
      idExhumacion: currentExhumacion?.idExhumacion || currentExhumacion?.id,

      nido: form.nido,

      fechaExhumacion: formatDateForTable(form.fechaExhumacion),
      fechaHoraExhumacion: form.fechaExhumacion,

      responsable: currentExhumacion?.responsable || form.responsable,

      eclosionados: toNumber(form.eclosionados),
      huevosSinEmbrion: toNumber(form.huevosSinEmbrion),
      embrionesMuertos: toNumber(form.embrionesMuertos),
      noEclosionados: toNumber(form.noEclosionados),
      neonatosMuertosEnNido: toNumber(form.neonatosMuertosEnNido),

      evidenciaDepredacion: Boolean(form.evidenciaDepredacion),

      tipoDepredador,
      depredacion: tipoDepredador,

      idTipoDepredador: form.evidenciaDepredacion
        ? form.idTipoDepredador
        : null,

      observaciones: form.observaciones.trim(),
    };

    try {
      setSaving(true);

      await onSave(payload);

      onClose?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={isEdit ? "Editar Exhumación" : "Registrar Exhumación"}
      subtitle={
        isEdit
          ? "Edita únicamente los datos operativos de la exhumación. El nido asociado no puede cambiarse."
          : "Ingresa los datos de la exhumación"
      }
      maxWidth="max-w-[560px]"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {isEdit && (
          <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-[13px] font-medium text-orange-700">
            Esta exhumación ya pertenece a un nido. Por historial, el nido y el
            responsable original no se pueden modificar.
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Nido">
            <input
              name="nido"
              value={form.nido}
              placeholder="Código del nido"
              className={`${inputClass} ${isEdit ? disabledInputClass : ""}`}
              disabled={isEdit}
              readOnly={isEdit}
              required
            />
          </Field>

          <DateTimeInput
            label="Fecha de exhumación"
            name="fechaExhumacion"
            value={form.fechaExhumacion}
            onChange={handleChange}
            required
          />
        </div>

        {isEdit && (
          <Field label="Responsable">
            <input
              name="responsable"
              value={form.responsable}
              placeholder="Responsable"
              className={`${inputClass} ${disabledInputClass}`}
              disabled
              readOnly
            />
          </Field>
        )}

        <section className="rounded-xl border border-[#DDEBE7] bg-[#F8FCFA] p-4">
          <NumberRow
            label="Cascarones eclosionados:"
            name="eclosionados"
            value={form.eclosionados}
            onChange={handleNumberChange}
          />

          <NumberRow
            label="Huevos sin embrión:"
            name="huevosSinEmbrion"
            value={form.huevosSinEmbrion}
            onChange={handleNumberChange}
          />

          <NumberRow
            label="Embriones muertos:"
            name="embrionesMuertos"
            value={form.embrionesMuertos}
            onChange={handleNumberChange}
          />

          <NumberRow
            label="Huevos no eclosionados:"
            name="noEclosionados"
            value={form.noEclosionados}
            onChange={handleNumberChange}
          />

          <NumberRow
            label="Neonatos muertos en nido:"
            name="neonatosMuertosEnNido"
            value={form.neonatosMuertosEnNido}
            onChange={handleNumberChange}
          />
        </section>

        <section className="rounded-xl border border-[#DDEBE7] bg-[#F8FCFA] p-4">
          <label className="flex items-center justify-between gap-4">
            <span className="text-[13px] font-semibold text-[#10231F]">
              Evidencia de depredación
            </span>

            <input
              type="checkbox"
              name="evidenciaDepredacion"
              checked={form.evidenciaDepredacion}
              onChange={handleChange}
              className="h-4 w-4 accent-[#0F6B3D]"
            />
          </label>

          <div className="mt-4">
            <Field label="Tipo de depredador">
              <select
                name="idTipoDepredador"
                value={form.idTipoDepredador}
                onChange={handleChange}
                className={inputClass}
                disabled={!form.evidenciaDepredacion}
                required={form.evidenciaDepredacion}
              >
                <option value="">Selecciona un depredador</option>

                {tiposDepredadorOptions.map((depredador) => (
                  <option key={depredador.value} value={depredador.value}>
                    {depredador.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </section>

        <Field label="Observaciones">
          <textarea
            name="observaciones"
            value={form.observaciones}
            onChange={handleChange}
            placeholder="Comentarios adicionales sobre la exhumación..."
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
        name={name}
        value={value}
        onChange={onChange}
        className={numberInputClass}
        required
      />
    </div>
  );
}

export default ExhumacionFormModal;
