const prisma = require("../../config/prisma");

const {
  TOTAL_POSICIONES_CORRAL,
  serializeBigInt,
  normalizeText,
  getRangoFechas,
  calcularPorcentaje,
  nidoOcupaPosicion,
} = require("./helpers");

const obtenerReporteCorrales = async (filtros = {}) => {
  const where = {
    ...getRangoFechas(filtros, "fecha_instalacion"),
  };

  if (filtros.corral && filtros.corral !== "Todos") {
    where.codigo = {
      equals: filtros.corral,
      mode: "insensitive",
    };
  }

  const corrales = await prisma.corral.findMany({
    where,
    include: {
      estado_corral: true,
      tipo_corral: true,
      sector_corral: {
        include: {
          nido: {
            include: {
              estado_nido: true,
            },
          },
        },
      },
    },
    orderBy: {
      id_corral: "asc",
    },
  });

  const rows = corrales.map((corral) => {
    const nidosOcupados = corral.sector_corral.reduce((total, sector) => {
      const nidosActivos = sector.nido.filter(nidoOcupaPosicion).length;
      return total + nidosActivos;
    }, 0);

    return [
      corral.codigo,
      corral.estado_corral?.nombre || "Sin estado",
      corral.tipo_corral?.nombre || "Sin tipo",
      String(nidosOcupados),
      calcularPorcentaje(nidosOcupados, TOTAL_POSICIONES_CORRAL),
      corral.ubicacion || "Sin ubicación",
    ];
  });

  const totalCorrales = corrales.length;

  const activos = corrales.filter(
    (corral) => normalizeText(corral.estado_corral?.nombre) === "activo",
  ).length;

  const mantenimiento = corrales.filter(
    (corral) =>
      normalizeText(corral.estado_corral?.nombre) === "en mantenimiento",
  ).length;

  const cerrados = corrales.filter(
    (corral) => normalizeText(corral.estado_corral?.nombre) === "cerrado",
  ).length;

  return serializeBigInt({
    title: "Reporte de Corrales",
    subtitle: "Resumen de estado y ocupación de corrales.",
    columns: ["Corral", "Estado", "Tipo", "Nidos", "Ocupación", "Ubicación"],
    rows,
    indicators: [
      { label: "Total corrales", value: totalCorrales },
      { label: "Activos", value: activos },
      { label: "En mantenimiento", value: mantenimiento },
      { label: "Cerrados", value: cerrados },
    ],
  });
};

module.exports = {
  obtenerReporteCorrales,
};