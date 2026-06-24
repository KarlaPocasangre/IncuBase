import { useEffect, useMemo, useState } from "react";
import { FileBarChart } from "lucide-react";

import ReportSummaryCards from "../../components/reportes/ReportSummaryCards";
import ReportFilters from "../../components/reportes/ReportFilters";
import ReportTypeCard from "../../components/reportes/ReportTypeCard";
import ReportPreviewTable from "../../components/reportes/ReportPreviewTable";

import { perfilRequest } from "../../services/auth.service";
import { obtenerCorrales } from "../../services/corrales.service";
import { getEspeciesRequest } from "../../services/catalogos.service";

import {
  obtenerReportePorTipo,
  obtenerResumenReportes,
} from "../../services/reportes.service";

import {
  exportReporteToExcel,
  exportReporteToPdf,
} from "../../utils/reportesExport.helpers";

import { generalSummary, reportTypes } from "./reportes.config";

const EMPTY_REPORT = {
  title: "Vista previa del reporte",
  subtitle: "Selecciona un reporte y genera la vista previa.",
  columns: [],
  rows: [],
  indicators: [],
};

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getArrayResponse(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data?.[key])) return data.data[key];

  return [];
}

function getUsuarioFromResponse(response) {
  return (
    response?.usuario ||
    response?.user ||
    response?.data?.usuario ||
    response?.data?.user ||
    response?.perfil ||
    response
  );
}

function getReporteFromResponse(response) {
  return (
    response?.reporte ||
    response?.data?.reporte ||
    response?.data ||
    response ||
    EMPTY_REPORT
  );
}

function getResumenFromResponse(response) {
  return (
    response?.resumen ||
    response?.data?.resumen ||
    response?.data ||
    response ||
    null
  );
}

function getRolTexto(usuario) {
  return (
    usuario?.rol?.nombre_rol ||
    usuario?.rol?.nombre ||
    usuario?.rol ||
    usuario?.nombre_rol ||
    usuario?.nombreRol ||
    usuario?.tipoUsuario ||
    usuario?.tipo_usuario ||
    ""
  );
}

function getRolKey(usuario) {
  const rolTexto = normalizeText(getRolTexto(usuario));

  if (rolTexto.includes("administrador") || rolTexto === "admin") {
    return "admin";
  }

  if (rolTexto.includes("tecnico")) {
    return "tecnico";
  }

  return "tecnico";
}

function getRolLabel(rolKey) {
  if (rolKey === "admin") return "Administrador";

  return "Técnico";
}

function getVisibleFiltersByReport(reportId) {
  if (reportId === "corrales") {
    return {
      showCorral: true,
      showEspecie: false,
    };
  }

  if (reportId === "eclosion") {
    return {
      showCorral: true,
      showEspecie: true,
    };
  }

  if (reportId === "consolidado") {
    return {
      showCorral: false,
      showEspecie: true,
    };
  }

  return {
    showCorral: true,
    showEspecie: true,
  };
}

function buildCorralesOptions(corrales) {
  const options = corrales
    .map((corral) => corral.codigo || corral.nombre || corral.label)
    .filter(Boolean);

  return ["Todos", ...options];
}

function buildEspeciesOptions(especies) {
  const options = especies
    .map((especie) => especie.nombre_comun || especie.nombre || especie.label)
    .filter(Boolean);

  return ["Todas", ...options];
}

function buildSummaryData(resumen) {
  return generalSummary.map((item) => {
    if (item.title === "Nidos registrados") {
      return {
        ...item,
        value: resumen?.nidosRegistrados ?? 0,
      };
    }

    if (item.title === "Tasa de eclosión") {
      return {
        ...item,
        value: resumen?.tasaEclosion ?? "0%",
      };
    }

    if (item.title === "Corrales activos") {
      return {
        ...item,
        value: resumen?.corralesActivos ?? 0,
      };
    }

    if (item.title === "Alertas generadas") {
      return {
        ...item,
        value: resumen?.alertasGeneradas ?? 0,
      };
    }

    return item;
  });
}

function reporteTieneDatos(report) {
  return Array.isArray(report?.rows) && report.rows.length > 0;
}

function ReportesPage() {
  const [usuario, setUsuario] = useState(null);
  const [loadingUsuario, setLoadingUsuario] = useState(true);

  const [summary, setSummary] = useState(generalSummary);
  const [corralesOptions, setCorralesOptions] = useState(["Todos"]);
  const [especiesOptions, setEspeciesOptions] = useState(["Todas"]);
  const [loadingCatalogos, setLoadingCatalogos] = useState(false);

  const [selectedReportId, setSelectedReportId] = useState("corrales");
  const [reportData, setReportData] = useState(EMPTY_REPORT);
  const [loadingReport, setLoadingReport] = useState(false);

  const [filters, setFilters] = useState({
    fechaInicio: "",
    fechaFin: "",
    corral: "Todos",
    especie: "Todas",
  });

  useEffect(() => {
    const cargarPerfil = async () => {
      try {
        setLoadingUsuario(true);

        const response = await perfilRequest();
        const usuarioPerfil = getUsuarioFromResponse(response);

        setUsuario(usuarioPerfil);
      } catch (error) {
        console.error("Error al obtener perfil:", error);
        setUsuario(null);
      } finally {
        setLoadingUsuario(false);
      }
    };

    cargarPerfil();
  }, []);

  useEffect(() => {
    const cargarResumen = async () => {
      try {
        const response = await obtenerResumenReportes();
        const resumen = getResumenFromResponse(response);

        setSummary(buildSummaryData(resumen));
      } catch (error) {
        console.error("Error al cargar resumen de reportes:", error);
        setSummary(generalSummary);
      }
    };

    cargarResumen();
  }, []);

  useEffect(() => {
    const cargarCatalogos = async () => {
      try {
        setLoadingCatalogos(true);

        const [corralesResponse, especiesResponse] = await Promise.all([
          obtenerCorrales(),
          getEspeciesRequest(),
        ]);

        const corralesData = getArrayResponse(corralesResponse, "corrales");
        const especiesData = getArrayResponse(especiesResponse, "especies");

        setCorralesOptions(buildCorralesOptions(corralesData));
        setEspeciesOptions(buildEspeciesOptions(especiesData));
      } catch (error) {
        console.error("Error al cargar catálogos de reportes:", error);

        setCorralesOptions(["Todos"]);
        setEspeciesOptions(["Todas"]);
      } finally {
        setLoadingCatalogos(false);
      }
    };

    cargarCatalogos();
  }, []);

  const rolKey = getRolKey(usuario);
  const rolLabel = getRolLabel(rolKey);

  const allowedReports = useMemo(() => {
    return reportTypes.filter((report) => report.roles.includes(rolKey));
  }, [rolKey]);

  const cargarReporte = async (reportId, filtros = filters) => {
    try {
      setLoadingReport(true);

      const response = await obtenerReportePorTipo(reportId, filtros);
      const reporte = getReporteFromResponse(response);

      setReportData(reporte);
    } catch (error) {
      console.error("Error al generar reporte:", error);
      setReportData(EMPTY_REPORT);
    } finally {
      setLoadingReport(false);
    }
  };

  useEffect(() => {
    if (loadingUsuario || !allowedReports.length) return;

    const selectedIsAllowed = allowedReports.some(
      (report) => report.id === selectedReportId,
    );

    if (!selectedIsAllowed) {
      const firstAllowedReport = allowedReports[0].id;

      setSelectedReportId(firstAllowedReport);
      cargarReporte(firstAllowedReport);

      return;
    }

    cargarReporte(selectedReportId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingUsuario, allowedReports, selectedReportId]);

  const visibleFilters = getVisibleFiltersByReport(selectedReportId);

  const handleChangeFilters = (event) => {
    const { name, value } = event.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleClearFilters = () => {
    const cleanFilters = {
      fechaInicio: "",
      fechaFin: "",
      corral: "Todos",
      especie: "Todas",
    };

    setFilters(cleanFilters);
    cargarReporte(selectedReportId, cleanFilters);
  };

  const handleSelectReport = (reportId) => {
    const cleanFilters = {
      fechaInicio: "",
      fechaFin: "",
      corral: "Todos",
      especie: "Todas",
    };

    setSelectedReportId(reportId);
    setFilters(cleanFilters);
    cargarReporte(reportId, cleanFilters);
  };

  const handleGenerateReport = async () => {
    await cargarReporte(selectedReportId, filters);
  };

  const handleExportPdf = () => {
    if (!reporteTieneDatos(reportData)) {
      console.warn("No hay datos disponibles para exportar a PDF.");
      return;
    }

    exportReporteToPdf({
      report: reportData,
      filters,
      rol: rolLabel,
    });
  };

  const handleExportExcel = async () => {
    if (!reporteTieneDatos(reportData)) {
      console.warn("No hay datos disponibles para exportar a Excel.");
      return;
    }

    await exportReporteToExcel({
      report: reportData,
      filters,
      rol: rolLabel,
    });
  };

  if (loadingUsuario) {
    return (
      <div className="rounded-2xl border border-[#D8E5DF] bg-white p-6 text-sm font-medium text-gray-500 shadow-sm">
        Cargando permisos de reportes...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ReportSummaryCards summary={summary} />

      <section className="rounded-2xl border border-[#D8E5DF] bg-white shadow-sm">
        <div className="border-b border-[#D8E5DF] px-6 py-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <FileBarChart className="h-5 w-5 text-[#0F6B3D]" />

                <h2 className="text-lg font-bold text-[#163832]">
                  Centro de reportes
                </h2>
              </div>

              <p className="mt-1 text-sm text-gray-500">
                Selecciona un reporte, ajusta filtros y genera una vista previa
                exportable.
              </p>
            </div>

            <span className="w-fit rounded-full border border-[#BFD8D2] bg-[#EFF8F5] px-4 py-1.5 text-xs font-semibold text-[#0F6B3D]">
              Rol actual: {rolLabel}
            </span>
          </div>
        </div>

        <div className="space-y-6 p-6">
          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#163832]">
                  1. Selecciona el tipo de reporte
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Solo se muestran los reportes disponibles para tu rol.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {allowedReports.map((report) => (
                <ReportTypeCard
                  key={report.id}
                  report={report}
                  active={selectedReportId === report.id}
                  onSelect={() => handleSelectReport(report.id)}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3">
              <h3 className="text-sm font-bold text-[#163832]">
                2. Configura filtros
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Los filtros se adaptan al reporte seleccionado.
              </p>
            </div>

            <ReportFilters
              filters={filters}
              corralesOptions={corralesOptions}
              especiesOptions={especiesOptions}
              onChange={handleChangeFilters}
              onClear={handleClearFilters}
              showCorral={visibleFilters.showCorral}
              showEspecie={visibleFilters.showEspecie}
              loadingCatalogos={loadingCatalogos}
            />
          </div>

          <div>
            <div className="mb-3">
              <h3 className="text-sm font-bold text-[#163832]">
                3. Consulta y exporta
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Genera la vista previa o exporta el reporte seleccionado.
              </p>
            </div>

            <ReportPreviewTable
              report={reportData}
              loading={loadingReport}
              onGenerate={handleGenerateReport}
              onExportPdf={handleExportPdf}
              onExportExcel={handleExportExcel}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export default ReportesPage;
