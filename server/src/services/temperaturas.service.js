const prisma = require('../config/prisma')

const serializeBigInt = (data) => {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === 'bigint' ? value.toString() : value
    )
  )
}

const crearRegistroTemperatura = async (data) => {
  const sector = await prisma.sector_corral.findUnique({
    where: {
      id_sector_corral: Number(data.idSectorCorral),
    },
    include: {
      nido: {
        include: {
          estado_nido: true,
        },
      },
    },
  })

  const nido = sector?.nido?.[0]

  if (!nido) {
    throw new Error('No existe un nido asociado a este sector')
  }

  const estado = nido.estado_nido?.nombre?.toLowerCase()

  if (estado === 'eclosionado' || estado === 'exhumado') {
    throw new Error('No se puede registrar temperatura para un nido finalizado')
  }

  data.mediciones.forEach((medicion) => {
    const temperatura = Number(medicion.temperatura)

    if (temperatura < 0 || temperatura > 90) {
      throw new Error('La temperatura debe estar entre 0°C y 90°C')
    }
  })

  const registro = await prisma.registro_temperatura.create({
    data: {
      id_sector_corral: Number(data.idSectorCorral),
      fecha_hora_medicion: new Date(data.fechaHoraMedicion),
      observaciones: data.observaciones || null,
      registrado_por: Number(data.registradoPor || 1),

      detalle_temperatura: {
        create: data.mediciones.map((medicion) => ({
          profundidad_cm: Number(medicion.profundidadCm),
          temperatura: Number(medicion.temperatura),
          orden_medicion: medicion.ordenMedicion,
        })),
      },
    },
    include: {
      detalle_temperatura: true,
      sector_corral: true,
    },
  })

  return serializeBigInt(registro)
}

const obtenerUltimaTemperaturaPorSector = async (idSector) => {
  const registro = await prisma.registro_temperatura.findFirst({
    where: {
      id_sector_corral: Number(idSector),
    },
    orderBy: {
      fecha_registro: 'desc',
    },
    include: {
      detalle_temperatura: true,
    },
  })

  return serializeBigInt(registro)
}

module.exports = {
  crearRegistroTemperatura,
  obtenerUltimaTemperaturaPorSector,
}