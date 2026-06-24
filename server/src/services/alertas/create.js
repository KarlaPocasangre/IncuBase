const prisma = require("../../config/prisma");

const {
  validarNivel,
} = require("./helpers");

const {
  obtenerAlertaPorId,
} = require("./queries");

async function crearAlerta(data) {
  if (!data.idTipoAlerta) {
    throw new Error("Debe seleccionar el tipo de alerta");
  }

  if (!data.nivel) {
    throw new Error("Debe seleccionar el nivel de alerta");
  }

  if (!data.titulo) {
    throw new Error("El título de la alerta es obligatorio");
  }

  if (!data.mensaje) {
    throw new Error("El mensaje de la alerta es obligatorio");
  }

  validarNivel(data.nivel);

  const nuevaAlerta = await prisma.alertas.create({
    data: {
      id_tipo_alerta: Number(data.idTipoAlerta),
      id_corral: data.idCorral ? Number(data.idCorral) : null,
      id_nido: data.idNido ? Number(data.idNido) : null,
      id_registro_temperatura: data.idRegistroTemperatura
        ? Number(data.idRegistroTemperatura)
        : null,
      nivel: data.nivel,
      titulo: data.titulo.trim(),
      mensaje: data.mensaje.trim(),
      estado: data.estado || "pendiente",
    },
  });

  return obtenerAlertaPorId(nuevaAlerta.id_alerta);
}

module.exports = {
  crearAlerta,
};