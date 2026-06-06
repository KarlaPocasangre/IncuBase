const prisma = require("../../config/prisma");

const { serializeBigInt, calcularPorcentaje } = require("./helpers");

const obtenerResumenReportes = async () => {
  const [totalNidos, corralesActivos, alertasGeneradas, eclosiones] =
    await Promise.all([
      prisma.nido.count(),

      prisma.corral.count({
        where: {
          estado_corral: {
            nombre: {
              equals: "Activo",
              mode: "insensitive",
            },
          },
        },
      }),

      prisma.alertas.count(),

      prisma.eclosion.findMany({
        select: {
          neonatos_vivos_fuera_arena: true,
          neonatos_vivos_dentro_arena: true,
          neonatos_muertos_fuera_arena: true,
          neonatos_muertos_dentro_arena: true,
        },
      }),
    ]);

  const totalVivos = eclosiones.reduce((total, eclosion) => {
    return (
      total +
      Number(eclosion.neonatos_vivos_fuera_arena || 0) +
      Number(eclosion.neonatos_vivos_dentro_arena || 0)
    );
  }, 0);

  const totalMuertos = eclosiones.reduce((total, eclosion) => {
    return (
      total +
      Number(eclosion.neonatos_muertos_fuera_arena || 0) +
      Number(eclosion.neonatos_muertos_dentro_arena || 0)
    );
  }, 0);

  const tasaEclosion = calcularPorcentaje(
    totalVivos,
    totalVivos + totalMuertos,
  );

  return serializeBigInt({
    nidosRegistrados: totalNidos,
    tasaEclosion,
    corralesActivos,
    alertasGeneradas,
  });
};

module.exports = {
  obtenerResumenReportes,
};