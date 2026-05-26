import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  ThermometerSun,
  AlertTriangle,
  X,
  Egg,
  Fence,
} from "lucide-react";

import { obtenerAlertas } from "../../services/alertas.service";
import { perfilRequest } from "../../services/auth.service";
import { formatTiempoRelativo } from "../../utils/fecha.helpers";

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function getRolUsuario(usuario) {
  return (
    usuario?.rol ||
    usuario?.nombre_rol ||
    usuario?.rol_usuario ||
    usuario?.tipo_usuario ||
    usuario?.usuario?.rol ||
    usuario?.usuario?.nombre_rol ||
    usuario?.rol?.nombre_rol ||
    usuario?.rol?.nombre ||
    ""
  );
}

function getAlertaIcon(tipo = "") {
  const tipoNormalizado = normalizeText(tipo);

  if (tipoNormalizado.includes("temperatura")) return ThermometerSun;
  if (tipoNormalizado.includes("eclosion")) return Egg;
  if (tipoNormalizado.includes("corral")) return Fence;
  if (tipoNormalizado.includes("depredacion")) return AlertTriangle;

  return AlertTriangle;
}

function getNivelLabel(nivel) {
  const labels = {
    baja: "Baja",
    media: "Media",
    alta: "Alta",
    critica: "Crítica",
  };

  return labels[nivel] || "Nivel";
}

function getNivelDotClass(nivel) {
  const classes = {
    baja: "bg-emerald-500",
    media: "bg-amber-500",
    alta: "bg-red-500",
    critica: "bg-red-500",
  };

  return classes[nivel] || "bg-gray-400";
}

function getNivelBadgeClass(nivel) {
  const classes = {
    baja: "bg-emerald-100 text-emerald-700 border-emerald-200",
    media: "bg-amber-100 text-amber-700 border-amber-200",
    alta: "bg-red-100 text-red-700 border-red-200",
    critica: "bg-red-100 text-red-800 border-red-300",
  };

  return classes[nivel] || "bg-gray-100 text-gray-700 border-gray-200";
}

function getRelacionado(alerta) {
  const corral = alerta.corral?.codigo;
  const nido = alerta.nido?.codigo_nido;
  const tipo = alerta.tipo_alerta?.nombre || "";

  if (corral && nido) return `${corral} · ${nido}`;
  if (corral) return corral;
  if (nido) return nido;
  if (tipo) return tipo;

  return "Sin relación asignada";
}

function Topbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState(null);
  const [openAlerts, setOpenAlerts] = useState(false);
  const [alertas, setAlertas] = useState([]);
  const [loadingAlertas, setLoadingAlertas] = useState(false);

  const rol = getRolUsuario(usuario);
  const rolNormalizado = normalizeText(rol);

  const puedeVerAlertas =
    rolNormalizado.includes("administrador") ||
    rolNormalizado.includes("tecnico");

  const alertasPendientes = useMemo(() => {
    return alertas.filter((alerta) =>
      ["pendiente", "en_proceso"].includes(alerta.estado),
    );
  }, [alertas]);

  const alertasVisibles = useMemo(() => {
    return alertasPendientes.slice(0, 3);
  }, [alertasPendientes]);

  async function cargarPerfil() {
    try {
      const response = await perfilRequest();

      const usuarioPerfil =
        response?.usuario ||
        response?.user ||
        response?.data?.usuario ||
        response;

      setUsuario(usuarioPerfil || null);
    } catch (error) {
      console.error("Error cargando perfil en Topbar:", error);
      setUsuario(null);
    }
  }

  async function cargarAlertasTopbar() {
    try {
      setLoadingAlertas(true);

      const response = await obtenerAlertas();

      setAlertas(response.alertas || []);
    } catch (error) {
      console.error("Error cargando alertas del Topbar:", error);
      setAlertas([]);
    } finally {
      setLoadingAlertas(false);
    }
  }

  useEffect(() => {
    cargarPerfil();
  }, []);

  useEffect(() => {
    if (puedeVerAlertas) {
      cargarAlertasTopbar();
    }
  }, [puedeVerAlertas]);

  useEffect(() => {
    if (openAlerts && puedeVerAlertas) {
      cargarAlertasTopbar();
    }
  }, [openAlerts, puedeVerAlertas]);

  const getHomeTitleByRole = () => {
    if (rolNormalizado.includes("administrador")) {
      return {
        title: "Dashboard",
        subtitle: "Vista general del sistema",
      };
    }

    if (rolNormalizado.includes("tecnico")) {
      return {
        title: "Inicio Técnico",
        subtitle: "Panel operativo de registros, monitoreo y alertas",
      };
    }

    return {
      title: "Dashboard",
      subtitle: "Vista general del sistema",
    };
  };

  const titles = {
    "/": getHomeTitleByRole(),

    "/alertas": {
      title: "Alertas",
      subtitle: "Gestión y seguimiento de alertas del sistema",
    },

    "/registro-nidos": {
      title: "Registro de Nidos",
      subtitle: "Registrar un nuevo nido",
    },

    "/corrales-nidos": {
      title: "Vista de Corrales",
      subtitle: "Consulta los detalles de los nidos de un corral",
    },

    "/temperatura": {
      title: "Temperatura",
      subtitle: "Monitoreo de temperatura",
    },

    "/nacimientos": {
      title: "Eclosión",
      subtitle: "Nacimientos",
    },

    "/exhumacion": {
      title: "Exhumación",
      subtitle: "Exhumación",
    },

    "/reportes": {
      title: "Reportes",
      subtitle: "Reportes",
    },

    "/gestion-corrales": {
      title: "Corrales",
      subtitle: "Gestión de corrales",
    },

    "/gestion-nidos": {
      title: "Gestión de nidos",
      subtitle: "Gestión de nidos",
    },

    "/gestion-nacimientos": {
      title: "Eclosión",
      subtitle: "Gestión de Nacimientos",
    },

    "/gestion-exhumacion": {
      title: "Exhumación",
      subtitle: "Gestión de Exhumación",
    },

    "/usuarios": {
      title: "Usuarios",
      subtitle: "Gestión de Usuarios",
    },
  };

  const current = titles[location.pathname] || {
    title: "IncuBase",
    subtitle: "Sistema de gestión",
  };

  const handleGoToAlerts = () => {
    setOpenAlerts(false);
    navigate("/alertas");
  };

  const handleGoToAlertDetail = (idAlerta) => {
    setOpenAlerts(false);

    navigate("/alertas", {
      state: {
        focusAlertaId: idAlerta,
      },
    });
  };

  return (
    <header className="relative flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
      <div>
        <h1 className="text-xl font-semibold text-gray-800">{current.title}</h1>
        <p className="text-sm text-gray-500">{current.subtitle}</p>
      </div>

      {puedeVerAlertas && (
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenAlerts((prev) => !prev)}
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#D6E1DE] bg-[#F4F8F6] text-[#163832] transition hover:bg-[#E8F2EE] hover:text-[#006C3A]"
            aria-label="Ver alertas"
          >
            <Bell size={20} />

            {alertasPendientes.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D97706] px-1 text-[11px] font-bold text-white">
                {alertasPendientes.length}
              </span>
            )}
          </button>

          {openAlerts && (
            <div className="absolute right-0 top-14 z-50 w-[380px] rounded-2xl border border-[#D6E1DE] bg-white shadow-[0_16px_40px_rgba(0,0,0,0.12)]">
              <div className="flex items-start justify-between border-b border-[#E5ECE9] px-5 py-4">
                <div>
                  <h2 className="text-sm font-bold text-[#163832]">
                    Alertas pendientes
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    {alertasPendientes.length} eventos requieren atención
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setOpenAlerts(false)}
                  className="rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                  aria-label="Cerrar alertas"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="max-h-[320px] overflow-y-auto p-3">
                {loadingAlertas ? (
                  <div className="flex min-h-[150px] items-center justify-center text-sm text-gray-500">
                    Cargando alertas...
                  </div>
                ) : alertasVisibles.length > 0 ? (
                  alertasVisibles.map((alerta) => {
                    const tipoNombre = alerta.tipo_alerta?.nombre || "";
                    const Icon = getAlertaIcon(tipoNombre);

                    return (
                      <button
                        key={alerta.id_alerta}
                        type="button"
                        onClick={() => handleGoToAlertDetail(alerta.id_alerta)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[#F4F8F6]"
                      >
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${getNivelDotClass(
                            alerta.nivel,
                          )}`}
                        />

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5ECE9] bg-white text-[#163832]">
                          <Icon size={18} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="truncate text-sm font-bold text-[#163832]">
                              {alerta.titulo}
                            </h3>

                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getNivelBadgeClass(
                                alerta.nivel,
                              )}`}
                            >
                              {getNivelLabel(alerta.nivel)}
                            </span>
                          </div>

                          <p className="mt-0.5 truncate text-xs text-gray-500">
                            {getRelacionado(alerta)}
                          </p>

                          <p className="mt-1 text-[11px] text-gray-400">
                            {formatTiempoRelativo(alerta.fecha_generacion)}
                          </p>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="flex min-h-[150px] flex-col items-center justify-center rounded-xl bg-[#F8FCFA] px-4 text-center">
                    <Bell className="h-8 w-8 text-[#7BB9A0]" />

                    <p className="mt-2 text-sm font-semibold text-[#163832]">
                      No hay alertas pendientes
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Todo tranquilo por ahora.
                    </p>
                  </div>
                )}
              </div>

              <div className="border-t border-[#E5ECE9] px-4 py-3">
                <button
                  type="button"
                  onClick={handleGoToAlerts}
                  className="w-full rounded-xl bg-[#EEF7F3] px-4 py-2 text-sm font-semibold text-[#006C3A] transition hover:bg-[#DFF0E9]"
                >
                  Ver todas las alertas
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export default Topbar;
