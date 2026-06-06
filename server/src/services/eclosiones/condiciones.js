const prisma = require("../../config/prisma");

const { createError, toNumber } = require("./helpers");

async function validarCondicionMarea(idCondicionMarea) {
  if (!idCondicionMarea) {
    throw createError("Debe seleccionar la condición de marea");
  }

  const id = toNumber(idCondicionMarea, "idCondicionMarea");

  const condicionMarea = await prisma.condicion_marea.findUnique({
    where: {
      id_condicion_marea: id,
    },
  });

  if (!condicionMarea) {
    throw createError("La condición de marea seleccionada no existe");
  }

  return condicionMarea;
}

module.exports = {
  validarCondicionMarea,
};