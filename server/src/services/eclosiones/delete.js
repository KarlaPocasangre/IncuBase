const { createError } = require("./helpers");

async function eliminarEclosion() {
  throw createError(
    "No se pueden eliminar nacimientos porque forman parte del historial del sistema. Usa la edición controlada para corregir datos operativos.",
    405,
  );
}

module.exports = {
  eliminarEclosion,
};