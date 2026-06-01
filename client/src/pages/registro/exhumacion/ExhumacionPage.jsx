import RegistroExhumacionForm from "../../../components/exhumacion/RegistroExhumacionForm";
import ResumenExhumacionCard from "../../../components/exhumacion/ResumenExhumacionCard";
import SaveButton from "../../../components/common/SaveButton";
import ClearButton from "../../../components/common/ClearButton";

import { useExhumacionRegistro } from "./hooks/useExhumacionRegistro";

function ExhumacionPage() {
  const {
    form,
    nidos,
    tiposDepredador,
    nidoSeleccionado,
    resumen,
    fechaMaximaActual,
    handleChange,
    limpiarFormulario,
    guardarExhumacion,
  } = useExhumacionRegistro();

  return (
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_390px]">
      <RegistroExhumacionForm
        form={form}
        nidos={nidos}
        tiposDepredador={tiposDepredador}
        fechaMaximaActual={fechaMaximaActual}
        onChange={handleChange}
      />

      <aside className="space-y-4">
        <ResumenExhumacionCard
          nidoSeleccionado={nidoSeleccionado}
          resumen={resumen}
        />

        <SaveButton disabled={!nidoSeleccionado} onClick={guardarExhumacion}>
          Guardar Exhumación
        </SaveButton>

        <ClearButton
          variant="form"
          className="w-full"
          onClick={limpiarFormulario}
        >
          Limpiar Formulario
        </ClearButton>
      </aside>
    </section>
  );
}

export default ExhumacionPage;
