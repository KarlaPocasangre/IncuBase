const {
  obtenerCorrales,
  obtenerCorralPorId,
  obtenerSectoresPorCorral,
} = require("./corrales/queries");

const { crearCorral } = require("./corrales/create");

const { actualizarCorral } = require("./corrales/update");

const { cerrarCorral } = require("./corrales/close");

module.exports = {
  obtenerCorrales,
  obtenerCorralPorId,
  obtenerSectoresPorCorral,
  crearCorral,
  actualizarCorral,
  cerrarCorral,
};