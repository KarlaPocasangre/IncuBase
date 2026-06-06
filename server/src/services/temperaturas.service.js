const { crearRegistroTemperatura } = require("./temperaturas/create");

const {
  obtenerRegistrosTemperatura,
  obtenerResumenTemperaturas,
  obtenerRegistroTemperaturaPorId,
  obtenerUltimaTemperaturaPorCorral,
} = require("./temperaturas/queries");

const {
  actualizarRegistroTemperatura,
  actualizarGrupoRegistrosTemperatura,
} = require("./temperaturas/update");

const { eliminarRegistroTemperatura } = require("./temperaturas/delete");

module.exports = {
  obtenerRegistrosTemperatura,
  obtenerResumenTemperaturas,
  obtenerRegistroTemperaturaPorId,
  crearRegistroTemperatura,
  actualizarRegistroTemperatura,
  actualizarGrupoRegistrosTemperatura,
  eliminarRegistroTemperatura,
  obtenerUltimaTemperaturaPorCorral,
};