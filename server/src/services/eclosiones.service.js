const {
  obtenerEclosiones,
  obtenerResumenEclosiones,
  obtenerEclosionPorId,
} = require("./eclosiones/queries");

const { crearEclosion } = require("./eclosiones/create");

const { actualizarEclosion } = require("./eclosiones/update");

const { eliminarEclosion } = require("./eclosiones/delete");

module.exports = {
  obtenerEclosiones,
  obtenerResumenEclosiones,
  obtenerEclosionPorId,
  crearEclosion,
  actualizarEclosion,
  eliminarEclosion,
};