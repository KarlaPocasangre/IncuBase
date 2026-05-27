const prisma = require("../config/prisma");

const TOTAL_POSICIONES_CORRAL = 48;

const serializeBigInt = (data) => {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
};

const normalizeText = (value) => {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
};

const formatDate = (date) => {
  if (!date) return "Sin fecha";

  return new Date(date).toLocaleDateString("es-SV", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const getPeriodoLabel = (filtros = {}) => {
  const fechaInicio = filtros.fechaInicio
    ? formatDate(filtros.fechaInicio)
    : "";
  const fechaFin = filtros.fechaFin ? formatDate(filtros.fechaFin) : "";

  if (fechaInicio && fechaFin) {
    return `${fechaInicio} al ${fechaFin}`;
  }

  if (fechaInicio) {
    return `Desde ${fechaInicio}`;
  }

  if (fechaFin) {
    return `Hasta ${fechaFin}`;
  }

  return "Todos los registros";
};

const getRangoFechas = (filtros = {}, campo) => {
  const where = {};

  if (filtros.fechaInicio || filtros.fechaFin) {
    where[campo] = {};

    if (filtros.fechaInicio) {
      where[campo].gte = new Date(filtros.fechaInicio);
    }

    if (filtros.fechaFin) {
      where[campo].lte = new Date(filtros.fechaFin);
    }
  }

  return where;
};

const calcularPorcentaje = (valor, total) => {
  if (!total || total <= 0) return "0%";

  return `${Math.round((Number(valor) / Number(total)) * 100)}%`;
};

const nidoOcupaPosicion = (nido) => {
  const estado = normalizeText(nido.estado_nido?.nombre);

  return !["exhumado", "anulado"].includes(estado);
};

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
  obtenerReporteCorrales,
  obtenerReporteEclosion,
  obtenerReporteEstadistico,
  obtenerResumenReportes,
};
