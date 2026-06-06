const prisma = require("../../config/prisma");

const {
  serializeBigInt,
  formatDate,
  getRangoFechas,
  calcularPorcentaje,
} = require("./helpers");

const obtenerReporteEclosion = async (filtros = {}) => {
  const where = {
    ...getRangoFechas(filtros, "fecha_hora_eclosion"),
  };

  if (filtros.corral && filtros.corral !== "Todos") {
    where.nido = {
      ...(where.nido || {}),
      sector_corral: {
        corral: {
          codigo: {
            equals: filtros.corral,
            mode: "insensitive",
          },
        },
      },
    };
  }

  if (filtros.especie && filtros.especie !== "Todas") {
    where.nido = {
      ...(where.nido || {}),
      especie: {
        nombre_comun: {
          equals: filtros.especie,
          mode: "insensitive",
        },
      },
    };
  }

  const eclosiones = await prisma.eclosion.findMany({
    where,
    include: {
      nido: {
        include: {
          especie: true,
          sector_corral: {
            include: {
              corral: true,
            },
          },
        },
      },
      condicion_marea: true,
      usuario: {
        select: {
          nombre: true,
          apellido: true,
        },
      },
    },
    orderBy: {
      fecha_hora_eclosion: "desc",
    },
  });

  let totalVivos = 0;
  let totalMuertos = 0;
  let totalLiberados = 0;

  const rows = eclosiones.map((registro) => {
    const vivos =
      Number(registro.neonatos_vivos_fuera_arena || 0) +
      Number(registro.neonatos_vivos_dentro_arena || 0);

    const muertos =
      Number(registro.neonatos_muertos_fuera_arena || 0) +
      Number(registro.neonatos_muertos_dentro_arena || 0);

    const totalNeonatos = vivos + muertos;
    const tasa = calcularPorcentaje(vivos, totalNeonatos);
    const liberados = registro.fecha_hora_liberacion ? vivos : 0;

    totalVivos += vivos;
    totalMuertos += muertos;
    totalLiberados += liberados;

    return [
      registro.nido?.codigo_nido || "Sin nido",
      registro.nido?.especie?.nombre_comun || "Sin especie",
      registro.nido?.sector_corral?.corral?.codigo || "Sin corral",
      String(vivos),
      String(muertos),
      String(liberados),
      tasa,
      formatDate(registro.fecha_hora_eclosion),
    ];
  });

  const tasaPromedio = calcularPorcentaje(
    totalVivos,
    totalVivos + totalMuertos,
  );

  return serializeBigInt({
    title: "Reporte de Eclosión",
    subtitle: "Resultados de nacimientos y liberaciones.",
    columns: [
      "Nido",
      "Especie",
      "Corral",
      "Vivos",
      "Muertos",
      "Liberados",
      "Tasa",
      "Fecha",
    ],
    rows,
    indicators: [
      { label: "Nidos eclosionados", value: eclosiones.length },
      { label: "Neonatos vivos", value: totalVivos },
      { label: "Neonatos liberados", value: totalLiberados },
      { label: "Tasa promedio", value: tasaPromedio },
    ],
  });
};

module.exports = {
  obtenerReporteEclosion,
};