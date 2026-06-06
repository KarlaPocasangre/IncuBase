const prisma = require("../../config/prisma");

const {
  createError,
  toNumber,
  obtenerEstadoNidoPorNombre,
} = require("./helpers");

const {
  toNonNegativeNumber,
  validarNidoParaExhumacion,
} = require("./validations");

const {
  crearAlertaDepredacion,
  resolverAlertaNidoProximo,
} = require("./alertas");

const { obtenerExhumacionPorId } = require("./queries");

async function crearExhumacion(data, usuarioAutenticado) {
  const idNido = toNumber(data.idNido, "idNido");

  const realizadoPor =
    usuarioAutenticado?.id_usuario ||
    usuarioAutenticado?.id ||
    data.realizadoPor;

  if (!realizadoPor) {
    throw createError(
      "No se pudo identificar el usuario que realiza la exhumación",
      401,
    );
  }

  const { nido, fechaExhumacion } = await validarNidoParaExhumacion(
    idNido,
    data.fechaHoraExhumacion,
  );

  const estadoExhumado = await obtenerEstadoNidoPorNombre("Exhumado");

  if (!estadoExhumado) {
    throw createError(
      'No existe el estado de nido "Exhumado" en catálogos',
      500,
    );
  }

  const evidenciaDepredacion = Boolean(data.evidenciaDepredacion);

  if (evidenciaDepredacion && !data.idTipoDepredador) {
    throw createError("Debe seleccionar el tipo de depredador");
  }

  const payload = {
    id_nido: idNido,
    realizado_por: Number(realizadoPor),
    fecha_hora_exhumacion: fechaExhumacion,

    huevos_sin_embrion: toNonNegativeNumber(
      data.huevosSinEmbrion,
      "huevosSinEmbrion",
    ),

    embriones_muertos: toNonNegativeNumber(
      data.embrionesMuertos,
      "embrionesMuertos",
    ),

    huevos_no_eclosionados: toNonNegativeNumber(
      data.huevosNoEclosionados,
      "huevosNoEclosionados",
    ),

    neonatos_muertos_en_nido: toNonNegativeNumber(
      data.neonatosMuertosEnNido,
      "neonatosMuertosEnNido",
    ),

    evidencia_depredacion: evidenciaDepredacion,

    id_tipo_depredador: evidenciaDepredacion
      ? Number(data.idTipoDepredador)
      : null,

    cascarones_eclosionados: toNonNegativeNumber(
      data.cascaronesEclosionados,
      "cascaronesEclosionados",
    ),

    observaciones: data.observaciones || null,
  };

  const exhumacionCreada = await prisma.$transaction(async (tx) => {
    const nuevaExhumacion = await tx.exhumacion.create({
      data: payload,
    });

    await tx.nido.update({
      where: {
        id_nido: idNido,
      },
      data: {
        id_estado_nido: estadoExhumado.id_estado_nido,
      },
    });

    await resolverAlertaNidoProximo(tx, idNido, realizadoPor);

    await crearAlertaDepredacion(tx, nido, nuevaExhumacion);

    return nuevaExhumacion;
  });

  return obtenerExhumacionPorId(exhumacionCreada.id_exhumacion);
}

module.exports = {
  crearExhumacion,
};