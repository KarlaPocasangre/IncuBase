const { createError } = require("./helpers");

const eliminarNido = async () => {
  throw createError(
    "No se pueden eliminar nidos porque forman parte del historial del sistema. Usa la opción de anular registro.",
    405,
  );
};

module.exports = {
  eliminarNido,
};