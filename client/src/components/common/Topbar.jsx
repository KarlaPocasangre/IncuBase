import { useLocation } from "react-router-dom";

import { useAuth } from "../../context/AuthContext.jsx";
import AlertBellDropdown from "./AlertBellDropdown";

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function Topbar() {
  const location = useLocation();
  const { usuario, autenticado } = useAuth();

  const rolNormalizado = normalizeText(usuario?.rol);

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

  return (
    <header className="relative flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
      <div>
        <h1 className="text-xl font-semibold text-gray-800">{current.title}</h1>
        <p className="text-sm text-gray-500">{current.subtitle}</p>
      </div>

      {autenticado && <AlertBellDropdown />}
    </header>
  );
}

export default Topbar;
