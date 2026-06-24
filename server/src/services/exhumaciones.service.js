const {
  obtenerExhumaciones,
  obtenerResumenExhumaciones,
  obtenerExhumacionPorId,
} = require("./exhumaciones/queries");

const { crearExhumacion } = require("./exhumaciones/create");

const { actualizarExhumacion } = require("./exhumaciones/update");

const { eliminarExhumacion } = require("./exhumaciones/delete");

module.exports = {
  obtenerExhumaciones,
  obtenerResumenExhumaciones,
  obtenerExhumacionPorId,
  crearExhumacion,
  actualizarExhumacion,
  eliminarExhumacion,
};