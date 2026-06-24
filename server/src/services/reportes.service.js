const { obtenerReporteCorrales } = require("./reportes/corrales");

const { obtenerReporteEclosion } = require("./reportes/eclosion");

const { obtenerReporteEstadistico } = require("./reportes/estadistico");

const { obtenerResumenReportes } = require("./reportes/resumen");

module.exports = {
  obtenerReporteCorrales,
  obtenerReporteEclosion,
  obtenerReporteEstadistico,
  obtenerResumenReportes,
};