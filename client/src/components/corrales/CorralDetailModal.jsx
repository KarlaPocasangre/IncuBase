import {
  ClipboardList,
  MapPin,
  CircleDot,
  Fence,
  CalendarDays,
  User,
  Binoculars,
} from "lucide-react";

import BaseModal from "../common/BaseModal";
import DetailSection from "../common/DetailSection";
import DetailRow from "../common/DetailRow";
import ModalActions from "../common/ModalActions";
import ModalButton from "../common/ModalButton";

function formatFecha(fecha) {
  if (!fecha) return "Sin fecha";

  const date = new Date(fecha);

  if (Number.isNaN(date.getTime())) {
    return fecha;
  }

  return date.toLocaleString("es-SV", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getValue(...values) {
  return values.find(
    (value) => value !== undefined && value !== null && value !== "",
  );
}

function getNombreUsuario(corral) {
  const usuario =
    corral?.usuario ||
    corral?.raw?.usuario ||
    corral?.creadoPorUsuario ||
    corral?.raw?.creadoPorUsuario ||
    null;

  if (usuario?.nombre || usuario?.apellido) {
    return `${usuario.nombre || ""} ${usuario.apellido || ""}`.trim();
  }

  if (usuario?.email) {
    return usuario.email;
  }

  const creadoPor = corral?.creadoPor;

  if (creadoPor && Number.isNaN(Number(creadoPor))) {
    return creadoPor;
  }

  const creadoPorId =
    corral?.creadoPorId ||
    corral?.raw?.creadoPor ||
    corral?.raw?.creado_por ||
    corral?.creado_por;

  if (creadoPorId) {
    return `Usuario #${creadoPorId}`;
  }

  return "Sin usuario";
}

function CorralDetailModal({ open, corral, onClose }) {
  if (!open || !corral) return null;

  const codigo = getValue(corral.codigo, corral.raw?.codigo, "Sin código");

  const ubicacion = getValue(
    corral.ubicacion,
    corral.raw?.ubicacion,
    "Sin ubicación",
  );

  const estado = getValue(
    corral.estado,
    corral.estado_corral?.nombre,
    corral.raw?.estado,
    corral.raw?.estado_corral?.nombre,
    "Sin estado",
  );

  const tipo = getValue(
    corral.tipo,
    corral.tipoCorral,
    corral.tipo_corral?.nombre,
    corral.raw?.tipo,
    corral.raw?.tipo_corral?.nombre,
    "Sin tipo",
  );

  const fechaInstalacion = getValue(
    corral.fechaInstalacionRaw,
    corral.raw?.fechaInstalacion,
    corral.raw?.fecha_instalacion,
    corral.fechaInstalacion,
  );

  const fechaCreacion = getValue(
    corral.fechaCreacionRaw,
    corral.raw?.fechaCreacion,
    corral.raw?.fecha_creacion,
    corral.fechaCreacion,
  );

  const observaciones = getValue(
    corral.observaciones,
    corral.raw?.observaciones,
    "Sin observaciones registradas.",
  );

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="Detalles del Corral"
      subtitle="Información general del corral"
      maxWidth="max-w-[460px]"
    >
      <DetailSection className="space-y-4">
        <DetailRow icon={ClipboardList} label="Código" value={codigo} />

        <DetailRow icon={MapPin} label="Ubicación" value={ubicacion} />

        <DetailRow icon={CircleDot} label="Estado" value={estado} />

        <DetailRow icon={Fence} label="Tipo de corral" value={tipo} />

        <DetailRow
          icon={CalendarDays}
          label="Fecha de instalación"
          value={formatFecha(fechaInstalacion)}
        />

        <DetailRow
          icon={User}
          label="Creado por"
          value={getNombreUsuario(corral)}
        />

        <DetailRow
          icon={CalendarDays}
          label="Fecha de creación"
          value={formatFecha(fechaCreacion)}
        />

        <div className="flex items-start gap-3">
          <Binoculars className="mt-[2px] h-[17px] w-[17px] shrink-0 text-[#79B49E]" />

          <div className="text-sm">
            <p className="font-semibold text-[#263D38]">Observaciones:</p>
            <p className="mt-1 leading-relaxed text-slate-500">
              {observaciones}
            </p>
          </div>
        </div>
      </DetailSection>

      <ModalActions align="center" className="mt-6">
        <ModalButton variant="accept" size="sm" onClick={onClose}>
          Aceptar
        </ModalButton>
      </ModalActions>
    </BaseModal>
  );
}

export default CorralDetailModal;
