import { useEffect, useMemo, useState } from "react";

import BaseModal from "../common/BaseModal";
import ModalActions from "../common/ModalActions";
import ModalButton from "../common/ModalButton";
import DateTimeInput from "../common/DateTimeInput";

function formatDateForInput(dateString) {
  if (!dateString) return "";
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

function getFilaNumero(fila) {
  const filas = {
    A: 1,
    B: 2,
    C: 3,
    D: 4,
    E: 5,
    F: 6,
  };

  return filas[String(fila).toUpperCase()] || Number(fila);
}

function esCasillaClara(fila, columna) {
  return (Number(fila) + Number(columna)) % 2 === 0;
}

function getSectorOptions() {
  const rows = ["A", "B", "C", "D", "E", "F"];
  const columns = ["01", "02", "03", "04", "05", "06", "07", "08"];

  return rows.flatMap((row) =>
    columns.map((column) => ({
      value: `${row}-${column}`,
      label: `${row}-${column}`,
      fila: row,
      filaNumero: getFilaNumero(row),
      columna: Number(column),
    })),
  );
}

function nidoOcupaSector(nido) {
  const estado = normalizeText(nido.estado);

  return estado !== "anulado" && estado !== "exhumado";
}

function getAvailableSectorOptions({
  idCorral,
  currentNidoId,
  nidosOptions,
  allSectorOptions,
}) {
  if (!idCorral) return [];

  const nidosDelCorral = nidosOptions.filter((nido) => {
    return Number(nido.idCorral) === Number(idCorral);
  });

  const posicionesOcupadas = new Set();

  nidosDelCorral.forEach((nido) => {
    const esMismoNido = Number(nido.id) === Number(currentNidoId);

    if (!esMismoNido && nidoOcupaSector(nido)) {
      posicionesOcupadas.add(nido.sector);
    }
  });

  const sectoresLibres = allSectorOptions.filter((sector) => {
    return !posicionesOcupadas.has(sector.value);
  });

  const hayClaraLibre = sectoresLibres.some((sector) =>
    esCasillaClara(sector.filaNumero, sector.columna),
  );

  if (hayClaraLibre) {
    return sectoresLibres.filter((sector) =>
      esCasillaClara(sector.filaNumero, sector.columna),
    );
  }

  return sectoresLibres;
}

const initialForm = {
  codigoNido: "",
  idEspecie: "",
  idCorral: "",
  especie: "",
  corral: "",
  sector: "",
  cantidadHuevos: "",
  estado: "",
  fechaDesove: "",
  fechaSiembra: "",
  profundidadNido: "",
  largoCaparazon: "",
  anchoCaparazon: "",
  procedenciaExacta: "",
};

const inputClass =
  "h-[43px] w-full rounded-lg border border-[#D7E4E1] bg-[#F8FCFA] px-4 text-[13px] text-slate-600 outline-none shadow-sm transition focus:border-[#2F9A78] focus:ring-2 focus:ring-[#2F9A78]/20";

const textareaClass =
  "h-[104px] w-full resize-none rounded-lg border border-[#D7E4E1] bg-[#F8FCFA] p-4 text-[13px] text-slate-600 outline-none shadow-sm transition placeholder:text-slate-400 focus:border-[#2F9A78] focus:ring-2 focus:ring-[#2F9A78]/20";

const numericFields = [
  "cantidadHuevos",
  "profundidadNido",
  "largoCaparazon",
  "anchoCaparazon",
];

const integerFields = ["cantidadHuevos"];

function NidoFormModal({ open, mode = "add", nido, onClose, onSave }) {
  const isEdit = mode === "edit";
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const editMode = nido?.editMode || "full";
  const isFullEdit = isEdit && editMode === "full";
  const isLimitedEdit = isEdit && editMode === "limited";

  const especiesOptions = nido?.especiesOptions || [];
  const corralesOptions = nido?.corralesOptions || [];
  const nidosOptions = nido?.nidosOptions || [];

  const allSectorOptions = useMemo(() => getSectorOptions(), []);

  const availableSectorOptions = useMemo(() => {
    return getAvailableSectorOptions({
      idCorral: form.idCorral,
      currentNidoId: nido?.id,
      nidosOptions,
      allSectorOptions,
    });
  }, [form.idCorral, nido?.id, nidosOptions, allSectorOptions]);

  const modalSubtitle = useMemo(() => {
    if (!isEdit) return "Ingresa los datos del nuevo nido";

    if (isLimitedEdit) {
      return "Este nido ya tiene nacimiento o exhumación. Solo puedes editar datos descriptivos.";
    }

    return "Edita los datos permitidos del nido";
  }, [isEdit, isLimitedEdit]);

  useEffect(() => {
    if (open && nido && isEdit) {
      setForm({
        codigoNido: nido.codigoNido || "",
        idEspecie: String(nido.idEspecie || nido.raw?.id_especie || ""),
        idCorral: String(
          nido.idCorral || nido.raw?.sector_corral?.id_corral || "",
        ),
        especie: nido.especie || "",
        corral: nido.corral || "",
        sector: nido.sector || "",
        cantidadHuevos: nido.cantidadHuevos || "",
        estado: nido.estado || "",
        fechaDesove: formatDateForInput(
          nido.fechaDesoveRaw || nido.fechaDesove,
        ),
        fechaSiembra: formatDateForInput(
          nido.fechaSiembraRaw || nido.fechaSiembra,
        ),
        profundidadNido: nido.profundidadNido || "",
        largoCaparazon: nido.largoCaparazon || "",
        anchoCaparazon: nido.anchoCaparazon || "",
        procedenciaExacta: nido.procedenciaExacta || "",
      });

      setErrors({});
    }

    if (open && !isEdit) {
      setForm(initialForm);
      setErrors({});
    }
  }, [open, nido, isEdit]);

  const validateNumericField = (name, value) => {
    if (!numericFields.includes(name)) return "";

    if (value === "") {
      if (name === "cantidadHuevos" && !isLimitedEdit) {
        return "La cantidad de huevos es obligatoria.";
      }

      if (name === "profundidadNido" && !isLimitedEdit) {
        return "La profundidad del nido es obligatoria.";
      }

      return "";
    }

    const numberValue = Number(value);

    if (Number.isNaN(numberValue)) return "Ingresa un número válido.";
    if (numberValue < 0) return "No se permiten números negativos.";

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
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (numericFields.includes(name)) {
      if (value.includes("-")) return;

      const errorMessage = validateNumericField(name, value);

      setErrors((prev) => ({
        ...prev,
        [name]: errorMessage,
      }));
    }

    setForm((prev) => {
      const nextForm = {
        ...prev,
        [name]: value,
      };

      if (name === "idCorral") {
        nextForm.sector = "";
      }

      return nextForm;
    });
  };

  const validateForm = () => {
    const nextErrors = {};

    const fieldsToValidate = isLimitedEdit
      ? ["largoCaparazon", "anchoCaparazon"]
      : numericFields;

    fieldsToValidate.forEach((field) => {
      const errorMessage = validateNumericField(field, form[field]);

      if (errorMessage) {
        nextErrors[field] = errorMessage;
      }
    });

    if (!isLimitedEdit) {
      if (!form.idEspecie) {
        nextErrors.idEspecie = "Selecciona una especie.";
      }

      if (!form.idCorral) {
        nextErrors.idCorral = "Selecciona un corral.";
      }

      if (!form.sector) {
        nextErrors.sector = "Selecciona una posición.";
      } else {
        const sectorDisponible = availableSectorOptions.some(
          (sector) => sector.value === form.sector,
        );

        if (!sectorDisponible) {
          nextErrors.sector =
            "La posición seleccionada ya no está disponible para este corral.";
        }
      }

      const fechaDesove = new Date(form.fechaDesove);
      const fechaSiembra = new Date(form.fechaSiembra);

      if (form.fechaDesove && form.fechaSiembra && fechaSiembra < fechaDesove) {
        nextErrors.fechaSiembra =
          "La fecha de siembra no puede ser menor que la fecha de desove.";
      }
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    const payload = {
      ...nido,
      id: nido?.id,
      editMode,
      largoCaparazon: form.largoCaparazon ? Number(form.largoCaparazon) : "",
      anchoCaparazon: form.anchoCaparazon ? Number(form.anchoCaparazon) : "",
      procedenciaExacta: form.procedenciaExacta || "",
    };

    if (!isLimitedEdit) {
      payload.idEspecie = Number(form.idEspecie);
      payload.idCorral = Number(form.idCorral);
      payload.sector = form.sector;
      payload.cantidadHuevos = Number(form.cantidadHuevos);
      payload.profundidadNido = Number(form.profundidadNido);
      payload.fechaDesove = formatDateForTable(form.fechaDesove);
      payload.fechaSiembra = formatDateForTable(form.fechaSiembra);
      payload.fechaDesoveRaw = form.fechaDesove;
      payload.fechaSiembraRaw = form.fechaSiembra;
    }

    onSave(payload);
  };

  const isSubmitDisabled = Object.values(errors).some(Boolean);

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={isEdit ? "Editar Nido" : "Agregar Nido"}
      subtitle={modalSubtitle}
      maxWidth="max-w-[680px]"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {isFullEdit && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-700">
            Este nido aún no tiene nacimiento ni exhumación registrada. Puedes
            corregir sus datos principales.
          </div>
        )}

        {isLimitedEdit && (
          <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-[13px] font-medium text-orange-700">
            Este nido ya tiene eventos históricos. Solo se permite editar
            procedencia exacta, largo y ancho del caparazón.
          </div>
        )}

        {!isLimitedEdit && (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Especie">
                <select
                  name="idEspecie"
                  value={form.idEspecie}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Selecciona una especie</option>

                  {especiesOptions.map((especie) => (
                    <option key={especie.id_especie} value={especie.id_especie}>
                      {especie.nombre_comun}
                    </option>
                  ))}
                </select>

                <ErrorMessage message={errors.idEspecie} />
              </Field>

              <Field label="Corral">
                <select
                  name="idCorral"
                  value={form.idCorral}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Selecciona un corral</option>

                  {corralesOptions.map((corral) => (
                    <option key={corral.id_corral} value={corral.id_corral}>
                      {corral.codigo}
                    </option>
                  ))}
                </select>

                <ErrorMessage message={errors.idCorral} />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <Field label="Sector / posición">
                <select
                  name="sector"
                  value={form.sector}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Selecciona posición</option>

                  {availableSectorOptions.map((sector) => (
                    <option key={sector.value} value={sector.value}>
                      {sector.label}
                    </option>
                  ))}
                </select>

                <ErrorMessage message={errors.sector} />

                {form.idCorral && availableSectorOptions.length === 0 && (
                  <p className="mt-2 text-[12px] font-medium text-orange-500">
                    No hay posiciones disponibles para este corral.
                  </p>
                )}
              </Field>

              <Field label="Cantidad de huevos">
                <input
                  type="number"
                  min="1"
                  step="1"
                  name="cantidadHuevos"
                  value={form.cantidadHuevos}
                  onChange={handleChange}
                  placeholder="Ej: 85"
                  className={inputClass}
                  required
                />

                <ErrorMessage message={errors.cantidadHuevos} />
              </Field>

              <Field label="Profundidad del nido">
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  name="profundidadNido"
                  value={form.profundidadNido}
                  onChange={handleChange}
                  placeholder="cm"
                  className={inputClass}
                  required
                />

                <ErrorMessage message={errors.profundidadNido} />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <DateTimeInput
                  label="Fecha y hora de desove"
                  name="fechaDesove"
                  value={form.fechaDesove}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <DateTimeInput
                  label="Fecha y hora de siembra"
                  name="fechaSiembra"
                  value={form.fechaSiembra}
                  onChange={handleChange}
                  required
                />

                <ErrorMessage message={errors.fechaSiembra} />
              </div>
            </div>
          </>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Largo del caparazón">
            <input
              type="number"
              min="0"
              step="0.01"
              name="largoCaparazon"
              value={form.largoCaparazon}
              onChange={handleChange}
              placeholder="cm"
              className={inputClass}
            />

            <ErrorMessage message={errors.largoCaparazon} />
          </Field>

          <Field label="Ancho del caparazón">
            <input
              type="number"
              min="0"
              step="0.01"
              name="anchoCaparazon"
              value={form.anchoCaparazon}
              onChange={handleChange}
              placeholder="cm"
              className={inputClass}
            />

            <ErrorMessage message={errors.anchoCaparazon} />
          </Field>
        </div>

        <Field label="Procedencia exacta">
          <textarea
            name="procedenciaExacta"
            value={form.procedenciaExacta}
            onChange={handleChange}
            placeholder="Describe el punto exacto de procedencia del nido..."
            className={textareaClass}
          />
        </Field>

        <ModalActions className="pt-3">
          <ModalButton variant="cancel" size="sm" onClick={onClose}>
            Cancelar
          </ModalButton>

          <ModalButton
            variant="update"
            size="sm"
            type="submit"
            disabled={isSubmitDisabled}
          >
            Modificar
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

function ErrorMessage({ message }) {
  if (!message) return null;

  return <p className="mt-2 text-[12px] font-medium text-red-500">{message}</p>;
}

export default NidoFormModal;
