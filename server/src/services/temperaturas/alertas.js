const {
  calcularPromedioTemperatura,
  obtenerNivelPorPromedio,
} = require("./helpers");

async function crearAlertaTemperatura(tx, registro, sector, detalles) {
  const promedio = calcularPromedioTemperatura(detalles);
  const nivel = obtenerNivelPorPromedio(promedio);

  if (!nivel) return;

  const tipoAlerta = await tx.tipo_alerta.findFirst({
    where: {
      nombre: {
        equals: "Temperatura fuera de rango",
        mode: "insensitive",
      },
    },
  });

  if (!tipoAlerta) return;

  const nido = sector.nido?.[0];

  await tx.alertas.create({
    data: {
      id_tipo_alerta: tipoAlerta.id_tipo_alerta,
      id_corral: sector.id_corral,
      id_nido: nido?.id_nido || null,
      id_registro_temperatura: registro.id_registro_temperatura,
      nivel,
      titulo: "Temperatura fuera de rango",
      mensaje: `Se registró un promedio de ${promedio.toFixed(
        2,
      )} °C en el sector ${sector.codigo_sector}.`,
      estado: "pendiente",
    },
  });
}

async function crearAlertaTemperaturaCorral(
  tx,
  corral,
  detalles,
  totalNidosAfectados,
  registroReferencia = null,
) {
  const promedio = calcularPromedioTemperatura(detalles);
  const nivel = obtenerNivelPorPromedio(promedio);

  if (!nivel) return;

  const tipoAlerta = await tx.tipo_alerta.findFirst({
    where: {
      nombre: {
        equals: "Temperatura fuera de rango",
        mode: "insensitive",
      },
    },
  });

  if (!tipoAlerta) return;

  await tx.alertas.create({
    data: {
      id_tipo_alerta: tipoAlerta.id_tipo_alerta,
      id_corral: corral.id_corral,
      id_nido: null,
      id_registro_temperatura:
        registroReferencia?.id_registro_temperatura || null,
      nivel,
      titulo: "Temperatura fuera de rango en corral",
      mensaje: `Se registró un promedio de ${promedio.toFixed(
        2,
      )} °C en el corral ${
        corral.codigo
      }. La medición fue aplicada a ${totalNidosAfectados} nidos activos.`,
      estado: "pendiente",
    },
  });
}

async function cancelarAlertasActivasTemperatura(tx, idRegistroTemperatura) {
  await tx.alertas.updateMany({
    where: {
      id_registro_temperatura: idRegistroTemperatura,
      estado: {
        in: ["pendiente", "en_proceso"],
      },
    },
    data: {
      estado: "cancelada",
    },
  });
}

async function cancelarAlertasActivasGrupoTemperatura(
  tx,
  idsRegistros,
  idCorral,
) {
  const tipoAlerta = await tx.tipo_alerta.findFirst({
    where: {
      nombre: {
        equals: "Temperatura fuera de rango",
        mode: "insensitive",
      },
    },
  });

  if (!tipoAlerta) return;

  await tx.alertas.updateMany({
    where: {
      id_tipo_alerta: tipoAlerta.id_tipo_alerta,
      id_corral: idCorral,
      estado: {
        in: ["pendiente", "en_proceso"],
      },
      OR: [
        {
          id_registro_temperatura: {
            in: idsRegistros,
          },
        },
        {
          id_registro_temperatura: null,
        },
      ],
    },
    data: {
      estado: "cancelada",
    },
  });
}

module.exports = {
  crearAlertaTemperatura,
  crearAlertaTemperaturaCorral,
  cancelarAlertasActivasTemperatura,
  cancelarAlertasActivasGrupoTemperatura,
};