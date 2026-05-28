import { useEffect, useMemo, useState } from "react";

import BaseModal from "../common/BaseModal";
import ModalActions from "../common/ModalActions";
import ModalButton from "../common/ModalButton";
import DateTimeInput from "../common/DateTimeInput";

function formatDateTimeLocal(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function getCurrentDateTimeLocal() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getTipoCorralId(tipo) {
  return String(tipo.id_tipo_corral || tipo.idTipoCorral || tipo.id || "");
}

function getEstadoCorralId(estado) {
  return String(
    estado.id_estado_corral || estado.idEstadoCorral || estado.id || "",
  );
}

function getIdEstadoActivo(estadosCorral = []) {
  const estadoActivo = estadosCorral.find(
    (estado) => normalizeText(estado.nombre) === "activo",
  );

  return getEstadoCorralId(estadoActivo || {});
}

const initialForm = {
  id: "",
  id_corral: "",
  codigo: "",
  ubicacion: "",
  fechaInstalacion: "",
  idTipoCorral: "",
  idEstadoCorral: "",
  observaciones: "",
};

const inputClass =
  "h-[43px] w-full rounded-lg border border-[#D7E4E1] bg-[#F8FCFA] px-4 text-[13px] text-slate-600 outline-none shadow-sm transition focus:border-[#2F9A78] focus:ring-2 focus:ring-[#2F9A78]/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400";

const textareaClass =
  "h-[104px] w-full resize-none rounded-lg border border-[#D7E4E1] bg-[#F8FCFA] p-4 text-[13px] text-slate-600 outline-none shadow-sm transition placeholder:text-slate-400 focus:border-[#2F9A78] focus:ring-2 focus:ring-[#2F9A78]/20";

function CorralFormModal({
  open,
  mode = "add",
  corral,
  item,
  onClose,
  onSave,
  tiposCorral = [],
  estadosCorral = [],
}) {
  const isEdit = mode === "edit";
  const corralData = corral || item;

  const [form, setForm] = useState(initialForm);
  const [errorFecha, setErrorFecha] = useState("");
  const [errorTipo, setErrorTipo] = useState("");
  const [errorEstado, setErrorEstado] = useState("");

  const currentDateTime = useMemo(() => getCurrentDateTimeLocal(), [open]);

  useEffect(() => {
    if (!open) return;

    if (isEdit && corralData) {
      const fechaOriginal =
        corralData.fechaInstalacionRaw ||
        corralData.raw?.fechaInstalacion ||
        corralData.raw?.fecha_instalacion ||
        corralData.fechaInstalacion ||
        corralData.fecha_instalacion ||
        "";

      setForm({
        id: String(corralData.id || corralData.id_corral || ""),
        id_corral: String(corralData.id_corral || corralData.id || ""),

        codigo: corralData.codigo || "",
        ubicacion: corralData.ubicacion || "",

        fechaInstalacion: formatDateTimeLocal(fechaOriginal),

        idTipoCorral: String(
          corralData.idTipoCorral ||
            corralData.id_tipo_corral ||
            corralData.raw?.idTipoCorral ||
            corralData.raw?.id_tipo_corral ||
            corralData.tipo_corral?.id_tipo_corral ||
            corralData.raw?.tipo_corral?.id_tipo_corral ||
            "",
        ),

        idEstadoCorral: String(
          corralData.idEstadoCorral ||
            corralData.id_estado_corral ||
            corralData.raw?.idEstadoCorral ||
            corralData.raw?.id_estado_corral ||
            corralData.estado_corral?.id_estado_corral ||
            corralData.raw?.estado_corral?.id_estado_corral ||
            "",
        ),

        observaciones:
          corralData.observaciones === "Sin observaciones"
            ? ""
            : corralData.observaciones || "",
      });

      setErrorFecha("");
      setErrorTipo("");
      setErrorEstado("");
      return;
    }

    setForm((prev) => {
      const alreadyInitialized =
        prev.ubicacion ||
        prev.fechaInstalacion ||
        prev.idTipoCorral ||
        prev.observaciones;

      if (alreadyInitialized) return prev;

      return {
        ...initialForm,
        idEstadoCorral: String(getIdEstadoActivo(estadosCorral)),
      };
    });

    setErrorFecha("");
    setErrorTipo("");
    setErrorEstado("");
  }, [open, isEdit, corralData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "fechaInstalacion") {
      const fechaSeleccionada = new Date(value);
      const ahora = new Date();

      if (value && fechaSeleccionada > ahora) {
        setErrorFecha("La fecha de instalación no puede ser futura.");
      } else {
        setErrorFecha("");
      }
    }

    if (name === "idTipoCorral") {
      setErrorTipo(value ? "" : "Debes seleccionar el tipo de corral.");
    }

    if (name === "idEstadoCorral") {
      setErrorEstado(value ? "" : "Debes seleccionar el estado del corral.");
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.ubicacion.trim()) {
      return;
    }

    if (!form.fechaInstalacion) {
      setErrorFecha("Debes ingresar la fecha de instalación.");
      return;
    }

    const fechaSeleccionada = new Date(form.fechaInstalacion);
    const ahora = new Date();

    if (fechaSeleccionada > ahora) {
      setErrorFecha("La fecha de instalación no puede ser futura.");
      return;
    }

    if (!form.idTipoCorral) {
      setErrorTipo("Debes seleccionar el tipo de corral.");
      return;
    }

    if (isEdit && !form.idEstadoCorral) {
      setErrorEstado("Debes seleccionar el estado del corral.");
      return;
    }

    const payload = {
      id: form.id,
      id_corral: form.id_corral,
      codigo: form.codigo,
      ubicacion: form.ubicacion.trim(),
      fechaInstalacion: form.fechaInstalacion,
      idTipoCorral: Number(form.idTipoCorral),
      idEstadoCorral: form.idEstadoCorral
        ? Number(form.idEstadoCorral)
        : undefined,
      observaciones: form.observaciones.trim(),
    };

    onSave(payload);
  };

  const isSubmitDisabled = Boolean(errorFecha || errorTipo || errorEstado);

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={isEdit ? "Editar Corral" : "Agregar Corral"}
      subtitle={
        isEdit
          ? "Edita los datos del corral"
          : "Ingresa los datos del nuevo corral"
      }
      maxWidth="max-w-[511px]"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {!isEdit && (
          <Field label="Código">
            <input
              type="text"
              value="Se generará automáticamente"
              disabled
              className="h-[43px] w-full cursor-not-allowed rounded-lg border border-[#D7E4E1] bg-[#EEF5F2] px-4 text-[13px] text-slate-500 outline-none shadow-sm"
            />
          </Field>
        )}

        <Field label="Ubicación">
          <input
            name="ubicacion"
            value={form.ubicacion}
            onChange={handleChange}
            placeholder="Zona sur de la playa"
            className={inputClass}
            required
          />
        </Field>

        <div>
          <DateTimeInput
            label="Fecha de instalación"
            name="fechaInstalacion"
            value={form.fechaInstalacion}
            onChange={handleChange}
            max={currentDateTime}
            required
          />

          {errorFecha && (
            <p className="mt-2 text-[12px] font-medium text-red-500">
              {errorFecha}
            </p>
          )}
        </div>

        <div
          className={`grid grid-cols-1 gap-7 ${isEdit ? "sm:grid-cols-2" : ""}`}
        >
          <div>
            <Field label="Tipo de Corral">
              <select
                name="idTipoCorral"
                value={form.idTipoCorral}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="">Selecciona el tipo de corral</option>

                {tiposCorral.map((tipo) => {
                  const idTipo = getTipoCorralId(tipo);

                  return (
                    <option key={idTipo} value={idTipo}>
                      {tipo.nombre}
                    </option>
                  );
                })}
              </select>
            </Field>

            {errorTipo && (
              <p className="mt-2 text-[12px] font-medium text-red-500">
                {errorTipo}
              </p>
            )}
          </div>

          {isEdit && (
            <div>
              <Field label="Estado del Corral">
                <select
                  name="idEstadoCorral"
                  value={form.idEstadoCorral}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Selecciona el estado</option>

                  {estadosCorral.map((estado) => {
                    const idEstado = getEstadoCorralId(estado);

                    return (
                      <option key={idEstado} value={idEstado}>
                        {estado.nombre}
                      </option>
                    );
                  })}
                </select>
              </Field>

              {errorEstado && (
                <p className="mt-2 text-[12px] font-medium text-red-500">
                  {errorEstado}
                </p>
              )}
            </div>
          )}
        </div>

        <Field label="Observaciones">
          <textarea
            name="observaciones"
            value={form.observaciones}
            onChange={handleChange}
            placeholder="Comentarios sobre el corral..."
            className={textareaClass}
          />
        </Field>

        <ModalActions className="pt-3">
          <ModalButton variant="cancel" size="sm" onClick={onClose}>
            Cancelar
          </ModalButton>

          <ModalButton
            variant={isEdit ? "update" : "add"}
            size="sm"
            type="submit"
            disabled={isSubmitDisabled}
          >
            {isEdit ? "Modificar" : "Guardar"}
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

export default CorralFormModal;
