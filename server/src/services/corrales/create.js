const prisma = require("../../config/prisma");

const {
  serializeBigInt,
  formatCorral,
  generarSectoresCorral,
} = require("./helpers");

const generarCodigoCorral = async () => {
  const ultimoCorral = await prisma.corral.findFirst({
    orderBy: {
      id_corral: "desc",
    },
  });

  const siguienteNumero = ultimoCorral ? Number(ultimoCorral.id_corral) + 1 : 1;

  return `COR-${String(siguienteNumero).padStart(4, "0")}`;
};

const crearCorral = async (data) => {
  const codigoGenerado = await generarCodigoCorral();

  const corralCreado = await prisma.$transaction(async (tx) => {
    const corral = await tx.corral.create({
      data: {
        codigo: codigoGenerado,
        ubicacion: data.ubicacion,
        fecha_instalacion: new Date(data.fechaInstalacion),
        id_tipo_corral: Number(data.idTipoCorral),
        id_estado_corral: Number(data.idEstadoCorral),
        observaciones: data.observaciones || null,
        creado_por: Number(data.creadoPor),
      },
    });

    const sectores = generarSectoresCorral(corral.id_corral, corral.codigo);

    await tx.sector_corral.createMany({
      data: sectores,
      skipDuplicates: true,
    });

    return tx.corral.findUnique({
      where: {
        id_corral: corral.id_corral,
      },
      include: {
        tipo_corral: true,
        estado_corral: true,
        usuario: {
          select: {
            id_usuario: true,
            nombre: true,
            apellido: true,
            email: true,
          },
        },
        sector_corral: {
          orderBy: [
            {
              fila: "asc",
            },
            {
              columna: "asc",
            },
          ],
        },
      },
    });
  });

  return serializeBigInt(formatCorral(corralCreado));
};

module.exports = {
  generarCodigoCorral,
  crearCorral,
};