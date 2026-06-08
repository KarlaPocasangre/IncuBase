import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Thermometer,
  FileSearch,
  Wrench,
  FileText,
  ChevronDown,
  UserCircle2,
  LogOut,
  ClipboardList,
  Egg,
  Users,
  Fence,
  Turtle,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";

import logo from "../../assets/logo-tortugaSVG.svg";
import turtleIcon from "../../assets/turtleWhite.svg";
import turtleCollapsedIcon from "../../assets/turtle2SVG.svg";

import { showLogoutConfirm } from "../../utils/alerts";
import { useAuth } from "../../context/AuthContext.jsx";

function Sidebar({ mobileOpen = false, onCloseMobile }) {
  const [collapsed, setCollapsed] = useState(false);
  const [gestionOpen, setGestionOpen] = useState(false);

  const navigate = useNavigate();
  const { usuario, logout } = useAuth();

  const normalizarRol = (rol) =>
    rol
      ?.trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const nombreCompleto = usuario
    ? `${usuario.nombre || ""} ${usuario.apellido || ""}`.trim()
    : "Usuario";

  const rolUsuarioOriginal = usuario?.rol?.trim() || "Sin rol";
  const rolUsuario = normalizarRol(usuario?.rol) || "Sin rol";

  const esAdministrador = rolUsuario === "Administrador";

  const sections = [
    {
      title: "Principal",
      items: [
        {
          label: "Dashboard",
          sublabel: "Inicio",
          path: "/",
          icon: LayoutDashboard,
          roles: ["Administrador", "Tecnico"],
        },
        {
          label: "Alertas",
          sublabel: "Seguimiento",
          path: "/alertas",
          icon: Bell,
          roles: ["Administrador", "Tecnico"],
        },
      ],
    },
    {
      title: "Monitoreo",
      items: [
        {
          label: "Corrales y Nidos",
          sublabel: "Consulta",
          path: "/corrales-nidos",
          icon: Fence,
          roles: ["Administrador", "Tecnico"],
        },
        {
          label: "Temperatura",
          sublabel: "Monitoreo",
          path: "/temperatura",
          icon: Thermometer,
          roles: ["Administrador", "Tecnico"],
        },
      ],
    },
    {
      title: "Registros",
      items: [
        {
          label: "Registro de Nidos",
          sublabel: "Nidos",
          path: "/registro-nidos",
          icon: Egg,
          roles: ["Administrador", "Tecnico"],
        },
        {
          label: "Registro de Nacimientos",
          sublabel: "Eclosión",
          path: "/nacimientos",
          icon: Turtle,
          collapsedIcon: turtleCollapsedIcon,
          roles: ["Administrador", "Tecnico"],
        },
        {
          label: "Registro de Exhumación",
          sublabel: "Exhumación",
          path: "/exhumacion",
          icon: FileSearch,
          roles: ["Administrador", "Tecnico"],
        },
      ],
    },
    {
      title: "Análisis",
      items: [
        {
          label: "Reportes",
          sublabel: "Documentos",
          path: "/reportes",
          icon: FileText,
          roles: ["Administrador", "Tecnico"],
        },
      ],
    },
  ];

  const sectionsPermitidas = sections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => !item.roles || item.roles.includes(rolUsuario),
      ),
    }))
    .filter((section) => section.items.length > 0);

  const gestionItems = [
    {
      label: "Gestión de corrales",
      path: "/gestion-corrales",
      icon: ClipboardList,
    },
    {
      label: "Gestión de Nidos",
      path: "/gestion-nidos",
      icon: Egg,
    },
    {
      label: "Gestión de Nacimientos",
      path: "/gestion-nacimientos",
      customIcon: turtleIcon,
      collapsedIcon: turtleCollapsedIcon,
    },
    {
      label: "Gestión de Exhumación",
      path: "/gestion-exhumacion",
      icon: FileSearch,
    },
    {
      label: "Gestión de Usuarios",
      path: "/usuarios",
      icon: Users,
    },
  ];

  const toggleCollapsed = () => {
    setCollapsed((prev) => !prev);
    setGestionOpen(false);
  };

  const handleMobileNavigation = () => {
    setGestionOpen(false);

    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const cerrarSesion = async () => {
    const result = await showLogoutConfirm();

    if (!result.isConfirmed) return;

    await logout();
    navigate("/login", { replace: true });
  };

  const renderMenuIcon = (item, isActive = false) => {
    const Icon = item.icon;

    if (item.customIcon) {
      return (
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-all ${
            isActive
              ? "bg-[#B9F3D4] text-[#063B34]"
              : "bg-white/8 text-white group-hover:bg-white/12"
          }`}
        >
          <img
            src={item.customIcon}
            alt={item.label}
            className="h-5 w-5 object-contain"
          />
        </span>
      );
    }

    return (
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-all ${
          isActive
            ? "bg-[#B9F3D4] text-[#063B34]"
            : "bg-white/8 text-white group-hover:bg-white/12"
        }`}
      >
        <Icon size={19} />
      </span>
    );
  };

  const renderGestionIcon = (isActive = false) => (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-all ${
        isActive
          ? "bg-[#B9F3D4] text-[#063B34]"
          : "bg-white/8 text-white group-hover:bg-white/12"
      }`}
    >
      <Wrench size={19} />
    </span>
  );

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh shrink-0 flex-col border-r border-white/10 bg-[#043D35] text-white shadow-[8px_0_30px_rgba(0,0,0,0.18)] transition-all duration-300 lg:sticky lg:top-0 lg:z-40 lg:h-screen ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 ${collapsed ? "lg:w-[88px]" : "lg:w-[280px]"} w-[280px]`}
      >
        <div className="flex h-[82px] shrink-0 items-center border-b border-white/10 px-4">
          <div
            className={`flex w-full items-center ${
              collapsed ? "justify-center" : "justify-between gap-3"
            }`}
          >
            <div
              className={`flex min-w-0 items-center ${
                collapsed ? "justify-center" : "gap-3"
              }`}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/10">
                <img
                  src={logo}
                  alt="Logo IncuBase"
                  className="h-8 w-8 object-contain"
                />
              </div>

              {!collapsed && (
                <div className="min-w-0">
                  <h2 className="truncate text-[18px] font-bold leading-none">
                    IncuBase
                  </h2>
                  <p className="mt-1 truncate text-xs font-medium text-white/65">
                    Playa Los Cóbanos
                  </p>
                </div>
              )}
            </div>

            {!collapsed && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={toggleCollapsed}
                  title="Contraer menú"
                  className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/75 transition-all hover:bg-white/10 hover:text-white lg:flex"
                >
                  <PanelLeftClose size={20} />
                </button>

                <button
                  type="button"
                  onClick={onCloseMobile}
                  title="Cerrar menú"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/75 transition-all hover:bg-white/10 hover:text-white lg:hidden"
                >
                  <X size={20} />
                </button>
              </div>
            )}
          </div>
        </div>

        {collapsed && (
          <button
            type="button"
            onClick={toggleCollapsed}
            title="Expandir menú"
            className="absolute right-[-14px] top-[27px] z-50 hidden h-8 w-8 items-center justify-center rounded-full border border-[#CFE0DA] bg-white text-[#063B34] shadow-md transition-all hover:scale-105 hover:bg-[#F3F8F6] lg:flex"
          >
            <PanelLeftOpen size={17} />
          </button>
        )}

        <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <nav className="flex flex-col gap-5">
            {sectionsPermitidas.map((section, sectionIndex) => (
              <div key={section.title} className="flex flex-col gap-1.5">
                {!collapsed ? (
                  <div className="px-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40">
                      {section.title}
                    </p>
                  </div>
                ) : sectionIndex > 0 ? (
                  <div className="mx-2 my-1 border-t border-white/10" />
                ) : null}

                {section.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    title={collapsed ? item.label : ""}
                    onClick={handleMobileNavigation}
                    className={({ isActive }) =>
                      `group relative flex items-center rounded-2xl transition-all duration-200 ${
                        collapsed
                          ? "justify-center px-2 py-1.5"
                          : "gap-3 px-3 py-2"
                      } ${
                        isActive
                          ? "bg-[#0E5A4F] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                          : "hover:bg-[#075047]"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-[#B9F3D4]" />
                        )}

                        {renderMenuIcon(item, isActive)}

                        {!collapsed && (
                          <div className="min-w-0 flex-1">
                            <p
                              className={`truncate text-sm font-semibold leading-tight ${
                                isActive ? "text-white" : "text-white/90"
                              }`}
                            >
                              {item.label}
                            </p>
                            <span
                              className={`block truncate text-xs leading-tight ${
                                isActive ? "text-white/70" : "text-white/50"
                              }`}
                            >
                              {item.sublabel}
                            </span>
                          </div>
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            ))}

            {esAdministrador && (
              <div className="flex flex-col gap-1.5">
                {!collapsed ? (
                  <div className="px-3 pt-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40">
                      Administración
                    </p>
                  </div>
                ) : (
                  <div className="mx-2 my-1 border-t border-white/10" />
                )}

                <div className="relative">
                  <button
                    type="button"
                    title={collapsed ? "Gestión" : ""}
                    onClick={() => setGestionOpen((prev) => !prev)}
                    onMouseEnter={() => collapsed && setGestionOpen(true)}
                    className={`group relative flex w-full items-center rounded-2xl transition-all duration-200 ${
                      collapsed
                        ? "justify-center px-2 py-1.5"
                        : "gap-3 px-3 py-2"
                    } ${gestionOpen ? "bg-[#0E5A4F]" : "hover:bg-[#075047]"}`}
                  >
                    {renderGestionIcon(gestionOpen)}

                    {!collapsed && (
                      <>
                        <div className="min-w-0 flex-1 text-left">
                          <p className="truncate text-sm font-semibold leading-tight text-white/90">
                            Gestión
                          </p>
                          <span className="block truncate text-xs leading-tight text-white/50">
                            Administración
                          </span>
                        </div>

                        <ChevronDown
                          size={16}
                          className={`text-white/65 transition-transform ${
                            gestionOpen ? "rotate-180" : ""
                          }`}
                        />
                      </>
                    )}
                  </button>

                  {!collapsed && gestionOpen && (
                    <div className="mt-2 ml-5 flex flex-col gap-1 border-l border-white/15 pl-4">
                      {gestionItems.map((item) => {
                        const Icon = item.icon;

                        return (
                          <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={handleMobileNavigation}
                            className={({ isActive }) =>
                              `flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-all ${
                                isActive
                                  ? "bg-[#B9F3D4] text-[#063B34]"
                                  : "text-white/70 hover:bg-[#075047] hover:text-white"
                              }`
                            }
                          >
                            {({ isActive }) => (
                              <>
                                {item.customIcon ? (
                                  <img
                                    src={
                                      isActive
                                        ? item.collapsedIcon || item.customIcon
                                        : item.customIcon
                                    }
                                    alt={item.label}
                                    className="h-[15px] w-[15px] shrink-0 object-contain"
                                  />
                                ) : (
                                  <Icon size={15} />
                                )}

                                <span className="truncate">{item.label}</span>
                              </>
                            )}
                          </NavLink>
                        );
                      })}
                    </div>
                  )}

                  {collapsed && gestionOpen && (
                    <div
                      onMouseLeave={() => setGestionOpen(false)}
                      className="fixed bottom-5 left-[98px] z-50 max-h-[calc(100vh-40px)] w-[255px] overflow-y-auto rounded-3xl border border-[#CFE0DA] bg-[#F5FAF8] p-3 shadow-[0_18px_45px_rgba(7,38,32,0.18)] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                    >
                      <div className="mb-2 px-2">
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#6D837C]">
                          Administración
                        </p>
                      </div>

                      <div className="flex flex-col gap-1">
                        {gestionItems.map((item) => {
                          const Icon = item.icon;

                          return (
                            <NavLink
                              key={item.path}
                              to={item.path}
                              onClick={handleMobileNavigation}
                              className={({ isActive }) =>
                                `flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition-all ${
                                  isActive
                                    ? "bg-[#C9DDD8] text-[#063B34]"
                                    : "text-[#21433F] hover:bg-[#E4EFEB]"
                                }`
                              }
                            >
                              {item.customIcon ? (
                                <img
                                  src={item.collapsedIcon || item.customIcon}
                                  alt={item.label}
                                  className="h-[17px] w-[17px] shrink-0 object-contain"
                                />
                              ) : (
                                <Icon size={17} />
                              )}

                              <span>{item.label}</span>
                            </NavLink>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </nav>
        </div>

        <div className="shrink-0 border-t border-white/10 bg-[#043D35] px-4 py-4">
          {collapsed ? (
            <button
              type="button"
              onClick={cerrarSesion}
              className="flex w-full items-center justify-center rounded-2xl p-3 text-white/85 transition-all hover:bg-[#075047] hover:text-white"
              title="Cerrar sesión"
            >
              <LogOut size={22} />
            </button>
          ) : (
            <div className="rounded-2xl bg-white/10 p-3 ring-1 ring-white/10">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                  <UserCircle2 size={28} className="text-white/90" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">
                    {nombreCompleto}
                  </p>
                  <p className="truncate text-xs text-white/55">
                    {rolUsuarioOriginal}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={cerrarSesion}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/70 transition-all hover:bg-white/10 hover:text-white"
                  title="Cerrar sesión"
                >
                  <LogOut size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
