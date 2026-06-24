const {
  obtenerNidos,
  obtenerNidosPorCorral,
  buscarNidoPorCodigo,
} = require("./nidos/queries");

const { crearNido } = require("./nidos/create");

const {
  actualizarNido,
  anularNido,
} = require("./nidos/update");

const { eliminarNido } = require("./nidos/delete");

module.exports = {
  obtenerNidos,
  obtenerNidosPorCorral,
  crearNido,
  buscarNidoPorCodigo,
  actualizarNido,
  anularNido,
  eliminarNido,
};