import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Egg, CalendarDays, Thermometer, Package } from "lucide-react";
import { obtenerUltimaTemperaturaPorCorral } from "../../services/temperaturas.service";

import ComboBox from "../common/ComboBox";

function getStatusLabel(estado) {
  if (estado === "proximo") return "Próximo a Eclosión";
  if (estado === "eclosionado") return "Eclosionado";
  if (estado === "exhumado") return "Exhumado";
  if (estado === "vacio") return "Vacío";

  return "Ocupado";
}

function getStatusClass(estado) {
  if (estado === "proximo") {
    return "bg-orange-100 text-orange-500";
  }

  if (estado === "eclosionado") {
    return "bg-blue-100 text-blue-500";
  }

  if (estado === "exhumado") {
    return "bg-red-100 text-red-500";
  }

  if (estado === "vacio") {
    return "bg-slate-100 text-slate-500";
  }

  return "bg-emerald-100 text-emerald-600";
}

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

function calcularDiasIncubando(fechaSiembra) {
  if (!fechaSiembra) return "Sin dato";

  const fechaInicio = new Date(fechaSiembra);
  const fechaActual = new Date();

  if (Number.isNaN(fechaInicio.getTime())) {
    return "Sin dato";
  }

  const diferenciaMs = fechaActual.getTime() - fechaInicio.getTime();

  if (diferenciaMs < 0) {
    return "0 días";
  }

  const dias = Math.floor(diferenciaMs / (1000 * 60 * 60 * 24));

  if (dias === 1) {
    return "1 día";
  }

  return `${dias} días`;
}

function NidoDetails({
  selectedNido,
  searchValue = "",
  searchOptions = [],
  onSearchChange = () => {},
  onSearchSubmit = () => {},
}) {
  const nido = selectedNido?.data;

  const navigate = useNavigate();

  const [temperaturaActual, setTemperaturaActual] = useState(null);

  useEffect(() => {
    const loadTemperatura = async () => {
      try {
        const idCorral = nido?.sector_corral?.id_corral;

        if (!idCorral) {
          setTemperaturaActual(null);
          return;
        }

        const data = await obtenerUltimaTemperaturaPorCorral(idCorral);
        const temperatura = data?.registro?.promedio;

        setTemperaturaActual(temperatura ?? null);
      } catch (error) {
        console.error("Error al cargar temperatura del corral:", error);
        setTemperaturaActual(null);
      }
    };

    loadTemperatura();
  }, [nido?.sector_corral?.id_corral]);

  const especie = nido?.especie?.nombre_comun || "Sin especie";
  const huevos = nido?.cantidad_huevos ?? "Sin dato";
  const fechaDesove = nido?.fecha_hora_desove || "";
  const fechaSiembra = nido?.fecha_hora_siembra || "";
  const profundidad = nido?.profundidad_nido ?? "Sin dato";
  const codigoNido = nido?.codigo_nido || "Sin código";
  const diasIncubando = calcularDiasIncubando(fechaSiembra);

  const nidoSearchOptions = searchOptions.filter((option) => {
    const texto = String(option || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    return texto.includes("nid") || texto.includes("nido");
  });

  return (
    <section className="rounded-2xl border border-[#CFE0DC] bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-lg font-bold text-[#10231F]">Detalles del nido</h2>

        <p className="text-sm text-slate-500">Selecciona un nido</p>
      </div>

      <div className="mt-5 flex gap-2">
        <ComboBox
          options={nidoSearchOptions}
          value={searchValue}
          onChange={(value) => {
            onSearchChange(value);
            onSearchSubmit(value);
          }}
          onOptionHover={onSearchChange}
          placeholder="Buscar por código del nido..."
          className="w-full"
        />

        <button
          type="button"
          onClick={() => onSearchSubmit(searchValue)}
          className="h-12 rounded-lg bg-[#0F6B3D] px-4 text-sm font-bold text-white transition hover:bg-[#0B5631]"
        >
          Buscar
        </button>
      </div>

      {!selectedNido ? (
        <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
          <Egg className="h-14 w-14 text-slate-400" />

          <p className="mt-5 max-w-[260px] text-sm text-slate-500">
            Selecciona un nido de la cuadrícula para ver sus detalles
          </p>
        </div>
      ) : (
        <div className="mt-4">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span
              className={`rounded-lg px-3 py-1 text-sm font-bold ${getStatusClass(
                selectedNido.estado,
              )}`}
            >
              {getStatusLabel(selectedNido.estado)}
            </span>

            <span className="rounded-lg border border-[#CFE0DC] bg-white px-4 py-1 text-sm text-[#10231F]">
              {especie}
            </span>

            <span className="rounded-lg border border-[#CFE0DC] bg-white px-4 py-1 text-sm text-[#10231F]">
              {selectedNido.row}-{selectedNido.col}
            </span>

            <span className="rounded-lg border border-[#CFE0DC] bg-white px-4 py-1 text-sm font-semibold text-[#10231F]">
              {codigoNido}
            </span>
          </div>

          {selectedNido.estado === "exhumado" ? (
            <div className="rounded-xl bg-[#EEF5F2] p-5">
              <div className="flex items-center gap-3 text-slate-500">
                <CalendarDays className="h-5 w-5" />

                <span>Fecha y hora de Exhumación</span>
              </div>

              <p className="mt-6 text-center text-lg font-bold text-[#10231F]">
                {formatFecha(fechaSiembra)}
              </p>
            </div>
          ) : selectedNido.estado === "eclosionado" ? (
            <>
              <div className="mt-5 rounded-xl bg-[#EEF5F2] px-5 py-5">
                <div className="flex items-start gap-4">
                  <CalendarDays className="mt-1 h-5 w-5 text-slate-500" />

                  <div>
                    <p className="text-sm text-slate-500">
                      Fecha y hora de Eclosión
                    </p>

                    <p className="mt-1 text-[15px] font-bold text-[#10231F]">
                      {formatFecha(fechaSiembra)}
                    </p>
                  </div>
                </div>

                <div className="my-5 h-px bg-[#DCE7E2]" />

                <div className="flex items-start gap-4">
                  <CalendarDays className="mt-1 h-5 w-5 text-slate-500" />

                  <div>
                    <p className="text-sm text-slate-500">
                      Fecha y hora de Liberación
                    </p>

                    <p className="mt-1 text-[15px] font-bold text-[#10231F]">
                      {formatFecha(fechaSiembra)}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate("/exhumacion")}
                className="mt-5 flex h-11 w-full items-center justify-center gap-3 rounded-xl bg-[#087A45] text-sm font-bold text-white hover:bg-[#06643A]"
              >
                <Package className="h-5 w-5" />
                Registrar Exhumación
              </button>
            </>
          ) : selectedNido.estado === "ocupado" ||
            selectedNido.estado === "proximo" ? (
            <>
              <div className="rounded-xl bg-[#EEF5F2] px-4 py-3">
                <InfoRow icon={Egg} label="Huevos" value={huevos} />

                <InfoRow
                  icon={CalendarDays}
                  label="Días incubando"
                  value={diasIncubando}
                />

                <InfoRow
                  icon={Thermometer}
                  label="Temperatura"
                  value={
                    temperaturaActual !== null
                      ? `${temperaturaActual}°C`
                      : "Sin datos"
                  }
                />

                <InfoRow
                  icon={Package}
                  label="Profundidad"
                  value={`${profundidad} cm`}
                />

                <InfoRow
                  icon={CalendarDays}
                  label="Fecha de desove"
                  value={formatFecha(fechaDesove)}
                />

                <InfoRow
                  icon={CalendarDays}
                  label="Fecha de siembra"
                  value={formatFecha(fechaSiembra)}
                />
              </div>

              <button
                type="button"
                onClick={() => navigate("/temperatura")}
                className="mt-4 flex h-9 w-full items-center justify-center gap-3 rounded-lg border border-[#CFE0DC] bg-[#F8FCFA] text-sm font-medium text-[#10231F] hover:bg-[#EEF5F2]"
              >
                <Thermometer className="h-5 w-5" />
                Registrar Temperatura
              </button>

              {selectedNido.estado === "proximo" && (
                <button
                  type="button"
                  onClick={() => navigate("/nacimientos")}
                  className="mt-3 flex h-10 w-full items-center justify-center gap-3 rounded-lg bg-[#087A45] text-sm font-bold text-white hover:bg-[#06643A]"
                >
                  <Egg className="h-5 w-5" />
                  Registrar Nacimiento
                </button>
              )}
            </>
          ) : null}
        </div>
      )}
    </section>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <div className="flex items-center gap-3 text-slate-500">
        <Icon className="h-5 w-5" />

        <span className="text-sm">{label}</span>
      </div>

      <span className="max-w-[180px] truncate text-right text-sm font-bold text-[#10231F]">
        {value}
      </span>
    </div>
  );
}

export default NidoDetails;
