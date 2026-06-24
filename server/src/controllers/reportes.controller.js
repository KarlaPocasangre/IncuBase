const reportesService = require("../services/reportes.service");

const obtenerReporteCorrales = async (req, res) => {
  try {
    const filtros = {
      fechaInicio: req.query.fechaInicio || "",
      fechaFin: req.query.fechaFin || "",
      corral: req.query.corral || "",
      especie: req.query.especie || "",
    };

    const reporte = await reportesService.obtenerReporteCorrales(filtros);

    return res.json({
      ok: true,
      message: "Reporte de corrales obtenido correctamente",
      reporte,
    });
  } catch (error) {
    console.error("Error al obtener reporte de corrales:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al obtener reporte de corrales",
    });
  }
};

const obtenerReporteEclosion = async (req, res) => {
  try {
    const filtros = {
      fechaInicio: req.query.fechaInicio || "",
      fechaFin: req.query.fechaFin || "",
      corral: req.query.corral || "",
      especie: req.query.especie || "",
    };

    const reporte = await reportesService.obtenerReporteEclosion(filtros);

    return res.json({
      ok: true,
      message: "Reporte de eclosión obtenido correctamente",
      reporte,
    });
  } catch (error) {
    console.error("Error al obtener reporte de eclosión:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al obtener reporte de eclosión",
    });
  }
};

const obtenerReporteEstadistico = async (req, res) => {
  try {
    const filtros = {
      fechaInicio: req.query.fechaInicio || "",
      fechaFin: req.query.fechaFin || "",
      corral: req.query.corral || "",
      especie: req.query.especie || "",
    };

    const reporte = await reportesService.obtenerReporteEstadistico(filtros);

    return res.json({
      ok: true,
      message: "Reporte estadístico obtenido correctamente",
      reporte,
    });
  } catch (error) {
    console.error("Error al obtener reporte estadístico:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al obtener reporte estadístico",
    });
  }
};

const obtenerResumenReportes = async (req, res) => {
  try {
    const resumen = await reportesService.obtenerResumenReportes();

    return res.json({
      ok: true,
      message: "Resumen de reportes obtenido correctamente",
      resumen,
    });
  } catch (error) {
    console.error("Error al obtener resumen de reportes:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al obtener resumen de reportes",
    });
  }
};

module.exports = {
  obtenerReporteCorrales,
  obtenerReporteEclosion,
  obtenerReporteEstadistico,
  obtenerResumenReportes,
};
