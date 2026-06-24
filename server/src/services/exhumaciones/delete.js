const { createError } = require("./helpers");

async function eliminarExhumacion() {
  throw createError(
    "No se pueden eliminar exhumaciones porque forman parte del historial del sistema. Usa la edición controlada para corregir datos operativos.",
    405,
  );
}

module.exports = {
  eliminarExhumacion,
};