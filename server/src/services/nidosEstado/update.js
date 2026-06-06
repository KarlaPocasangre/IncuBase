const prisma = require("../../config/prisma");

const {
  DIAS_PROXIMO_ECLOSION,
  NIVELES_ALERTA,
  ESTADOS_ALERTA,
} = require("../../constants/nidos.constants");

const { calcularDiasTranscurridos } = require("./helpers");

const {
  obtenerCatalogosEstadoNido,
  obtenerNidosEnIncubacion,
} = require("./queries");

async function actualizarNidosProximosAEclosion() {
  const { estadoEnIncubacion, estadoProximo, tipoAlerta } =
    await obtenerCatalogosEstadoNido();

  if (!estadoEnIncubacion || !estadoProximo || !tipoAlerta) {
    throw new Error(
      "No se encontraron los catálogos necesarios para actualizar nidos próximos a eclosión.",
    );
  }

  const nidosEnIncubacion = await obtenerNidosEnIncubacion(
    estadoEnIncubacion.id_estado_nido,
  );

  const nidosParaActualizar = nidosEnIncubacion.filter((nido) => {
    const diasTranscurridos = calcularDiasTranscurridos(
      nido.fecha_hora_siembra,
    );

    return diasTranscurridos >= DIAS_PROXIMO_ECLOSION;
  });

  for (const nido of nidosParaActualizar) {
    const diasTranscurridos = calcularDiasTranscurridos(
      nido.fecha_hora_siembra,
    );

    await prisma.$transaction(async (tx) => {
      await tx.nido.update({
        where: {
          id_nido: nido.id_nido,
        },
        data: {
          id_estado_nido: estadoProximo.id_estado_nido,
        },
      });

      const alertaExistente = await tx.alertas.findFirst({
        where: {
          id_nido: nido.id_nido,
          id_tipo_alerta: tipoAlerta.id_tipo_alerta,
          estado: {
            in: [ESTADOS_ALERTA.PENDIENTE, ESTADOS_ALERTA.EN_PROCESO],
          },
        },
      });

      if (!alertaExistente) {
        await tx.alertas.create({
          data: {
            id_tipo_alerta: tipoAlerta.id_tipo_alerta,
            id_corral: nido.sector_corral?.corral?.id_corral || null,
            id_nido: nido.id_nido,
            nivel: NIVELES_ALERTA.MEDIA,
            titulo: "Nido próximo a eclosión",
            mensaje: `El nido ${nido.codigo_nido} lleva ${diasTranscurridos} días desde su siembra y está próximo a eclosionar.`,
            estado: ESTADOS_ALERTA.PENDIENTE,
          },
        });
      }
    });
  }

  return {
    totalRevisados: nidosEnIncubacion.length,
    totalActualizados: nidosParaActualizar.length,
  };
}

module.exports = {
  actualizarNidosProximosAEclosion,
};