const { obtenerUsuarios } = require("./usuarios/queries");
const { crearUsuario } = require("./usuarios/create");
const { actualizarUsuario } = require("./usuarios/update");
const { desactivarUsuario } = require("./usuarios/deactivate");

module.exports = {
  obtenerUsuarios,
  crearUsuario,
  actualizarUsuario,
  desactivarUsuario,
};