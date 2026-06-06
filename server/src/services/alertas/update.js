const prisma = require("../../config/prisma");

const {
  toNumber,
  validarEstado,
} = require("./helpers");

const {
  obtenerAlertaPorId,
} = require("./queries");

async function actualizarEstadoAlerta(
  id,
  data,
  usuarioAutenticado,
) {
  const idAlerta = toNumber(id, "idAlerta");

  if (!data.estado) {
    throw new Error("Debe enviar el nuevo estado de la alerta");
  }

  validarEstado(data.estado);

  const alerta = await prisma.alertas.findUnique({
    where: {
      id_alerta: idAlerta,
    },
  });

  if (!alerta) {
    throw new Error("No se encontró la alerta solicitada");
  }

  const usuarioResolucion =
    usuarioAutenticado?.id_usuario ||
    usuarioAutenticado?.id ||
    data.resueltaPor ||
    null;

  const dataUpdate = {
    estado: data.estado,
  };

  if (data.estado === "resuelta") {
    dataUpdate.resuelta_por = usuarioResolucion
      ? Number(usuarioResolucion)
      : null;

    dataUpdate.fecha_resolucion = new Date();
  } else {
    dataUpdate.resuelta_por = null;
    dataUpdate.fecha_resolucion = null;
  }

  await prisma.alertas.update({
    where: {
      id_alerta: idAlerta,
    },
    data: dataUpdate,
  });

  return obtenerAlertaPorId(idAlerta);
}

async function resolverAlerta(
  id,
  data = {},
  usuarioAutenticado,
) {
  return actualizarEstadoAlerta(
    id,
    {
      ...data,
      estado: "resuelta",
    },
    usuarioAutenticado,
  );
}

module.exports = {
  actualizarEstadoAlerta,
  resolverAlerta,
};