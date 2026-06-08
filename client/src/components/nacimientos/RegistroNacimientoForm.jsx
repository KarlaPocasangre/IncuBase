import { Search, Heart, Skull, Waves } from "lucide-react";
import DateTimeInput from "../common/DateTimeInput";
import ComboBox from "../common/ComboBox";

function RegistroNacimientoForm({
  form,
  nidos,
  fechaMaximaActual,
  onChange,
  onSubmit,
}) {
  const nidoOptions = nidos.map((nido) => ({
    value: nido.id,
    label: nido.label || nido.codigo || nido.codigo_nido || `Nido ${nido.id}`,
  }));

  const handleComboBoxChange = (name, value) => {
    onChange({
      target: {
        name,
        value,
      },
    });
  };

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-[#C9DDD8] bg-white p-5 shadow-sm"
    >
      {/* HEADER */}
      <div className="mb-5 flex items-start gap-3">
        <Search className="mt-1 text-[#00796B]" size={24} />

        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Registro de Nacimientos
          </h2>

          <p className="text-sm text-slate-500">
            Ingreso de los datos de eclosión
          </p>
        </div>
      </div>

      {/* FILA 1 */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Nido*">
          <ComboBox
            options={nidoOptions}
            value={form.nido}
            placeholder="Buscar o seleccionar nido..."
            onChange={(value) => handleComboBoxChange("nido", value)}
          />
        </Field>

        <DateTimeInput
          label="Fecha y Hora de Eclosión*"
          name="fechaEclosion"
          value={form.fechaEclosion}
          onChange={onChange}
          max={fechaMaximaActual}
          required
        />

        <DateTimeInput
          label="Fecha y Hora de Liberación"
          name="fechaLiberacion"
          value={form.fechaLiberacion}
          onChange={onChange}
          min={form.fechaEclosion || undefined}
        />

        <Field label="Responsable de Liberación*">
          <input
            type="text"
            name="responsableLiberacion"
            value={form.responsableLiberacion}
            onChange={onChange}
            placeholder="ej: Karla Martínez"
            className="input-base"
            required
          />
        </Field>
      </div>

      {/* NEONATOS VIVOS */}
      <section className="mt-4">
        <div className="mb-3 flex items-center gap-2">
          <Heart className="text-emerald-500" size={20} />

          <h3 className="text-base font-semibold text-slate-800">
            Neonatos Vivos
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Dentro de la Arena">
            <input
              type="number"
              min="0"
              name="vivosDentro"
              value={form.vivosDentro}
              onChange={onChange}
              placeholder="ej: 95"
              className="input-base"
            />
          </Field>

          <Field label="Fuera de la Arena">
            <input
              type="number"
              min="0"
              name="vivosFuera"
              value={form.vivosFuera}
              onChange={onChange}
              placeholder="ej: 5"
              className="input-base"
            />
          </Field>
        </div>
      </section>

      {/* NEONATOS MUERTOS */}
      <section className="mt-4">
        <div className="mb-3 flex items-center gap-2">
          <Skull className="text-red-500" size={20} />

          <h3 className="text-base font-semibold text-slate-800">
            Neonatos Muertos
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Dentro de la Arena">
            <input
              type="number"
              min="0"
              name="muertosDentro"
              value={form.muertosDentro}
              onChange={onChange}
              placeholder="ej: 5"
              className="input-base"
            />
          </Field>

          <Field label="Fuera de la Arena">
            <input
              type="number"
              min="0"
              name="muertosFuera"
              value={form.muertosFuera}
              onChange={onChange}
              placeholder="ej: 0"
              className="input-base"
            />
          </Field>
        </div>
      </section>

      {/* ESTADO AMBIENTAL */}
      <section className="mt-4">
        <div className="mb-3 flex items-center gap-2">
          <Waves className="text-blue-500" size={20} />

          <h3 className="text-base font-semibold text-slate-800">
            Estado Ambiental
          </h3>
        </div>

        <div className="max-w-[260px]">
          <Field label="Condición de la marea">
            <select
              name="condicionMarea"
              value={form.condicionMarea}
              onChange={onChange}
              className="select-base"
            >
              <option value="">Seleccione la condición</option>
              <option value="1">Marea alta</option>
              <option value="2">Marea media</option>
              <option value="3">Marea baja</option>
            </select>
          </Field>
        </div>
      </section>

      {/* OBSERVACIONES */}
      <div className="mt-4">
        <Field label="Observaciones Adicionales">
          <textarea
            name="observaciones"
            value={form.observaciones}
            onChange={onChange}
            placeholder="Agregue notas relevantes sobre el proceso de eclosión, incidencias durante la liberación."
            className="textarea-base min-h-[80px]"
          />
        </Field>
      </div>
    </form>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#111827]">
        {label}
      </span>

      {children}
    </label>
  );
}

export default RegistroNacimientoForm;
