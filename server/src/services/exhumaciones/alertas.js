const { obtenerTipoAlertaPorNombre } = require("./helpers");

async function crearAlertaDepredacion(tx, nido, exhumacion) {
  if (!exhumacion.evidencia_depredacion) return;

  const tipoAlerta = await obtenerTipoAlertaPorNombre(
    "Evidencia de depredación",
  );

  if (!tipoAlerta) return;

  await tx.alertas.create({
    data: {
      id_tipo_alerta: tipoAlerta.id_tipo_alerta,
      id_corral: nido.sector_corral?.id_corral || null,
      id_nido: nido.id_nido,
      nivel: "critica",
      titulo: "Evidencia de depredación",
      mensaje: `Se registró evidencia de depredación en el nido ${nido.codigo_nido}.`,
      estado: "pendiente",
    },
  });
}

async function resolverAlertaNidoProximo(tx, idNido, idUsuario) {
  const tipoAlerta = await obtenerTipoAlertaPorNombre(
    "Nido próximo a eclosión",
  );

  if (!tipoAlerta) return;

  await tx.alertas.updateMany({
    where: {
      id_nido: idNido,
      id_tipo_alerta: tipoAlerta.id_tipo_alerta,
      estado: {
        in: ["pendiente", "en_proceso"],
      },
    },
    data: {
      estado: "resuelta",
      resuelta_por: Number(idUsuario),
      fecha_resolucion: new Date(),
    },
  });
}

module.exports = {
  crearAlertaDepredacion,
  resolverAlertaNidoProximo,
};