const {
  obtenerAlertas,
  obtenerResumenAlertas,
  obtenerAlertaPorId,
} = require("./alertas/queries");

const { crearAlerta } = require("./alertas/create");

const {
  actualizarEstadoAlerta,
  resolverAlerta,
} = require("./alertas/update");

const { eliminarAlerta } = require("./alertas/delete");

module.exports = {
  obtenerAlertas,
  obtenerResumenAlertas,
  obtenerAlertaPorId,
  crearAlerta,
  actualizarEstadoAlerta,
  resolverAlerta,
  eliminarAlerta,
};