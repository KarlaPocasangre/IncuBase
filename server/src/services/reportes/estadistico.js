const prisma = require("../../config/prisma");

const {
  serializeBigInt,
  getPeriodoLabel,
  getRangoFechas,
  calcularPorcentaje,
} = require("./helpers");

const obtenerReporteEstadistico = async (filtros = {}) => {
  const periodoLabel = getPeriodoLabel(filtros);

  const whereNidos = {
    ...getRangoFechas(filtros, "fecha_hora_siembra"),
  };

  if (filtros.especie && filtros.especie !== "Todas") {
    whereNidos.especie = {
      nombre_comun: {
        equals: filtros.especie,
        mode: "insensitive",
      },
    };
  }

  const [nidos, eclosiones, exhumaciones, alertasCriticas] = await Promise.all([
    prisma.nido.findMany({
      where: whereNidos,
      include: {
        especie: true,
        estado_nido: true,
      },
    }),

    prisma.eclosion.findMany({
      where: getRangoFechas(filtros, "fecha_hora_eclosion"),
    }),

    prisma.exhumacion.findMany({
      where: getRangoFechas(filtros, "fecha_hora_exhumacion"),
    }),

    prisma.alertas.count({
      where: {
        nivel: "critica",
        ...getRangoFechas(filtros, "fecha_generacion"),
      },
    }),
  ]);

  const totalNidos = nidos.length;

  const totalHuevos = nidos.reduce(
    (total, nido) => total + Number(nido.cantidad_huevos || 0),
    0,
  );

  const totalVivos = eclosiones.reduce((total, registro) => {
    return (
      total +
      Number(registro.neonatos_vivos_fuera_arena || 0) +
      Number(registro.neonatos_vivos_dentro_arena || 0)
    );
  }, 0);

  const totalMuertos = eclosiones.reduce((total, registro) => {
    return (
      total +
      Number(registro.neonatos_muertos_fuera_arena || 0) +
      Number(registro.neonatos_muertos_dentro_arena || 0)
    );
  }, 0);

  const totalCascarones = exhumaciones.reduce((total, registro) => {
    return total + Number(registro.cascarones_eclosionados || 0);
  }, 0);

  const exhumacionesConDepredacion = exhumaciones.filter(
    (registro) => registro.evidencia_depredacion,
  ).length;

  const exitoReproductivo = calcularPorcentaje(
    totalVivos,
    totalVivos + totalMuertos,
  );

  return serializeBigInt({
    title: "Reporte Estadístico",
    subtitle: "Resumen general para análisis de conservación.",
    columns: ["Indicador", "Valor", "Periodo", "Tendencia", "Observación"],
    rows: [
      [
        "Total de nidos",
        String(totalNidos),
        periodoLabel,
        totalNidos > 0 ? "Con registros" : "Sin registros",
        "Cantidad de nidos registrados en el período.",
      ],
      [
        "Huevos registrados",
        String(totalHuevos),
        periodoLabel,
        totalHuevos > 0 ? "Con registros" : "Sin registros",
        "Suma total de huevos registrados.",
      ],
      [
        "Neonatos vivos",
        String(totalVivos),
        periodoLabel,
        totalVivos > 0 ? "Con registros" : "Sin registros",
        "Total de neonatos vivos registrados en eclosión.",
      ],
      [
        "Éxito reproductivo",
        exitoReproductivo,
        periodoLabel,
        "Calculado",
        "Porcentaje basado en neonatos vivos sobre el total de neonatos registrados.",
      ],
      [
        "Exhumaciones",
        String(exhumaciones.length),
        periodoLabel,
        exhumaciones.length > 0 ? "Con registros" : "Sin registros",
        "Cantidad de exhumaciones registradas.",
      ],
      [
        "Cascarones eclosionados",
        String(totalCascarones),
        periodoLabel,
        totalCascarones > 0 ? "Con registros" : "Sin registros",
        "Total de cascarones eclosionados registrados.",
      ],
      [
        "Exhumaciones con depredación",
        String(exhumacionesConDepredacion),
        periodoLabel,
        exhumacionesConDepredacion > 0
          ? "Requiere seguimiento"
          : "Sin depredación registrada",
        "Exhumaciones donde se reportó evidencia de depredación.",
      ],
      [
        "Alertas críticas",
        String(alertasCriticas),
        periodoLabel,
        alertasCriticas > 0 ? "Requiere seguimiento" : "Sin alertas críticas",
        "Alertas críticas generadas durante el período.",
      ],
    ],
    indicators: [
      { label: "Nidos totales", value: totalNidos },
      { label: "Huevos registrados", value: totalHuevos },
      { label: "Éxito reproductivo", value: exitoReproductivo },
      { label: "Alertas críticas", value: alertasCriticas },
    ],
  });
};

module.exports = {
  obtenerReporteEstadistico,
};