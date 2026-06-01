const prisma = require("../config/prisma");

const MAX_OBSERVACIONES_LENGTH = 500;
const MAX_MOTIVO_CORRECCION_LENGTH = 300;

const RANGO_TEMPERATURA_MIN = 0;
const RANGO_TEMPERATURA_MAX = 60;

const RANGO_NORMAL_MIN = 28;
const RANGO_NORMAL_MAX = 33;

function serializeBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
}

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function toBigInt(value, fieldName) {
  if (value === null || value === undefined || value === "") {
    throw createError(`El campo ${fieldName} es obligatorio`);
  }

  const numberValue = Number(value);

  if (
    Number.isNaN(numberValue) ||
    !Number.isInteger(numberValue) ||
    numberValue <= 0
  ) {
    throw createError(`El campo ${fieldName} debe ser un identificador válido`);
  }

  return BigInt(numberValue);
}

function toPositiveNumber(value, fieldName) {
  if (value === null || value === undefined || value === "") {
    throw createError(`El campo ${fieldName} es obligatorio`);
  }

  const numberValue = Number(value);

  if (Number.isNaN(numberValue) || numberValue <= 0) {
    throw createError(`El campo ${fieldName} debe ser mayor a 0`);
  }

  return numberValue;
}

function validarTemperatura(value, index) {
  if (value === null || value === undefined || value === "") {
    throw createError(
      `La temperatura de la medición ${index + 1} es obligatoria`,
    );
  }

  const temperatura = Number(value);

  if (Number.isNaN(temperatura)) {
    throw createError(
      `La temperatura de la medición ${index + 1} debe ser numérica`,
    );
  }

  if (
    temperatura < RANGO_TEMPERATURA_MIN ||
    temperatura > RANGO_TEMPERATURA_MAX
  ) {
    throw createError(
      `La temperatura de la medición ${
        index + 1
      } debe estar entre ${RANGO_TEMPERATURA_MIN} y ${RANGO_TEMPERATURA_MAX} °C`,
    );
  }

  return temperatura;
}

function validarFechaMedicion(fechaHoraMedicion) {
  if (!fechaHoraMedicion) {
    throw createError("La fecha y hora de medición es obligatoria");
  }

  const fecha = new Date(fechaHoraMedicion);

  if (Number.isNaN(fecha.getTime())) {
    throw createError("La fecha y hora de medición no es válida");
  }

  const ahora = new Date();

  if (fecha > ahora) {
    throw createError("La fecha y hora de medición no puede ser futura");
  }

  return fecha;
}

function validarObservaciones(observaciones) {
  if (!observaciones) return null;

  const texto = String(observaciones).trim();

  if (texto.length > MAX_OBSERVACIONES_LENGTH) {
    throw createError(
      `Las observaciones no deben superar los ${MAX_OBSERVACIONES_LENGTH} caracteres`,
    );
  }

  return texto || null;
}

function validarMotivoCorreccion(motivoCorreccion) {
  if (!motivoCorreccion || !String(motivoCorreccion).trim()) {
    throw createError("El motivo de corrección es obligatorio");
  }

  const texto = String(motivoCorreccion).trim();

  if (texto.length > MAX_MOTIVO_CORRECCION_LENGTH) {
    throw createError(
      `El motivo de corrección no debe superar los ${MAX_MOTIVO_CORRECCION_LENGTH} caracteres`,
    );
  }

  return texto;
}

function getIdUsuarioAutenticado(usuarioAutenticado) {
  const idUsuario = usuarioAutenticado?.id_usuario || usuarioAutenticado?.id;

  if (!idUsuario) {
    throw createError(
      "No se pudo identificar el usuario que registra la temperatura",
      401,
    );
  }

  return toBigInt(idUsuario, "idUsuario");
}

function getNombreUsuario(usuarioAutenticado) {
  if (!usuarioAutenticado) return "Usuario del sistema";

  const nombreCompleto = `${usuarioAutenticado.nombre || ""} ${
    usuarioAutenticado.apellido || ""
  }`.trim();

  return (
    nombreCompleto ||
    usuarioAutenticado.email ||
    usuarioAutenticado.nombre ||
    "Usuario del sistema"
  );
}

function calcularPromedioTemperatura(detalles = []) {
  if (!detalles.length) return 0;

  const total = detalles.reduce((sum, item) => {
    return sum + Number(item.temperatura || 0);
  }, 0);

  return total / detalles.length;
}

function getEstadoGeneralTemperatura(promedio) {
  if (!promedio || promedio <= 0) return "sin_datos";

  if (promedio < RANGO_NORMAL_MIN || promedio > RANGO_NORMAL_MAX) {
    return "fuera_rango";
  }

  return "normal";
}

function obtenerNivelPorPromedio(promedio) {
  if (promedio >= 35 || promedio <= 24) return "critica";
  if (promedio >= 33 || promedio <= 26) return "alta";
  if (promedio >= 32 || promedio <= 27) return "media";

  return null;
}

function getInicioFinDiaActual() {
  const inicio = new Date();
  inicio.setHours(0, 0, 0, 0);

  const fin = new Date();
  fin.setHours(23, 59, 59, 999);

  return { inicio, fin };
}

function validarOrdenesDuplicadas(mediciones) {
  const ordenes = mediciones.map((medicion, index) => {
    const orden = medicion.orden || medicion.ordenMedicion;

    if (!orden || !String(orden).trim()) {
      throw createError(`El orden de la medición ${index + 1} es obligatorio`);
    }

    return normalizeText(orden);
  });

  const ordenesUnicas = new Set(ordenes);

  if (ordenes.length !== ordenesUnicas.size) {
    throw createError("No puedes repetir el orden de medición");
  }
}

function validarMediciones(mediciones) {
  if (!Array.isArray(mediciones) || mediciones.length === 0) {
    throw createError("Debe agregar al menos una medición de temperatura");
  }

  validarOrdenesDuplicadas(mediciones);

  return mediciones.map((medicion, index) => {
    const profundidad =
      medicion.profundidadCm ?? medicion.profundidad_cm ?? medicion.profundidad;

    const orden = medicion.orden || medicion.ordenMedicion;

    return {
      profundidad_cm: toPositiveNumber(
        profundidad,
        `profundidad de la medición ${index + 1}`,
      ),
      temperatura: validarTemperatura(medicion.temperatura, index),
      orden_medicion: String(orden).trim(),
    };
  });
}

function construirObservacionesConCorreccion({
  observacionesBase,
  motivoCorreccion,
  usuarioEditor,
}) {
  const fechaCorreccion = new Date().toLocaleString("es-SV", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  const base = String(observacionesBase || "").trim();

  return `${base}${base ? "\n\n" : ""}[Corrección ${fechaCorreccion}]
Motivo: ${motivoCorreccion}
Editado por: ${usuarioEditor}`;
}

function validarIdsRegistrosGrupo(idsRegistros) {
  if (!Array.isArray(idsRegistros) || idsRegistros.length === 0) {
    throw createError("Debes enviar al menos un registro para actualizar");
  }

  const ids = idsRegistros.map((id, index) => {
    return toBigInt(id, `idsRegistros[${index}]`);
  });

  const idsUnicos = [...new Set(ids.map((id) => id.toString()))].map((id) =>
    BigInt(id),
  );

  if (idsUnicos.length !== ids.length) {
    throw createError("No puedes enviar registros duplicados en el grupo");
  }

  return idsUnicos;
}

async function validarSectorDisponible(idSectorCorral) {
  const sector = await prisma.sector_corral.findUnique({
    where: {
      id_sector_corral: idSectorCorral,
    },
    include: {
      corral: {
        include: {
          estado_corral: true,
        },
      },
      nido: {
        include: {
          estado_nido: true,
        },
      },
    },
  });

  if (!sector) {
    throw createError("El sector seleccionado no existe", 404);
  }

  const estadoCorral = normalizeText(sector.corral?.estado_corral?.nombre);

  if (estadoCorral !== "activo") {
    throw createError(
      "Solo se puede registrar temperatura en corrales activos",
      400,
    );
  }

  const nido = sector.nido?.[0];

  if (nido) {
    const estadoNido = normalizeText(nido.estado_nido?.nombre);

    if (estadoNido === "eclosionado" || estadoNido === "exhumado") {
      throw createError(
        "No se puede registrar temperatura para un nido finalizado",
      );
    }
  }

  return sector;
}

async function validarCorralParaTemperatura(idCorral) {
  const corral = await prisma.corral.findUnique({
    where: {
      id_corral: idCorral,
    },
    include: {
      estado_corral: true,
    },
  });

  if (!corral) {
    throw createError("El corral seleccionado no existe", 404);
  }

  const estadoCorral = normalizeText(corral.estado_corral?.nombre);

  if (estadoCorral !== "activo") {
    throw createError(
      "Solo se puede registrar temperatura en corrales activos",
      400,
    );
  }

  return corral;
}

async function obtenerNidosActivosPorCorral(idCorral) {
  const nidos = await prisma.nido.findMany({
    where: {
      sector_corral: {
        id_corral: idCorral,
      },
      estado_nido: {
        nombre: {
          notIn: ["Eclosionado", "Exhumado"],
        },
      },
    },
    include: {
      estado_nido: true,
      sector_corral: {
        include: {
          corral: {
            include: {
              estado_corral: true,
            },
          },
        },
      },
    },
    orderBy: {
      id_sector_corral: "asc",
    },
  });

  if (!nidos.length) {
    throw createError(
      "No hay nidos activos en este corral para registrar temperatura",
      404,
    );
  }

  return nidos;
}

async function obtenerRegistrosGrupo(idsRegistros) {
  const registros = await prisma.registro_temperatura.findMany({
    where: {
      id_registro_temperatura: {
        in: idsRegistros,
      },
    },
    include: {
      sector_corral: {
        include: {
          corral: {
            include: {
              estado_corral: true,
            },
          },
          nido: {
            include: {
              estado_nido: true,
            },
          },
        },
      },
    },
    orderBy: {
      id_registro_temperatura: "asc",
    },
  });

  if (registros.length !== idsRegistros.length) {
    throw createError("Uno o más registros de temperatura no existen", 404);
  }

  const idsCorral = new Set(
    registros.map((registro) => registro.sector_corral?.id_corral?.toString()),
  );

  if (idsCorral.size !== 1) {
    throw createError(
      "Todos los registros del grupo deben pertenecer al mismo corral",
    );
  }

  const corral = registros[0].sector_corral?.corral;

  if (!corral) {
    throw createError("No se pudo identificar el corral del grupo");
  }

  const estadoCorral = normalizeText(corral.estado_corral?.nombre);

  if (estadoCorral !== "activo") {
    throw createError(
      "Solo se puede actualizar temperatura de corrales activos",
      400,
    );
  }

  return {
    registros,
    corral,
  };
}

async function validarRegistroDuplicado(
  idSectorCorral,
  fechaHoraMedicion,
  tx = prisma,
  idRegistroIgnorado = null,
) {
  const registroExistente = await tx.registro_temperatura.findFirst({
    where: {
      id_sector_corral: idSectorCorral,
      fecha_hora_medicion: fechaHoraMedicion,
      ...(idRegistroIgnorado
        ? {
            NOT: {
              id_registro_temperatura: idRegistroIgnorado,
            },
          }
        : {}),
    },
    select: {
      id_registro_temperatura: true,
    },
  });

  if (registroExistente) {
    throw createError(
      "Ya existe un registro de temperatura para este sector en esa fecha y hora",
      409,
    );
  }
}

async function validarRegistrosDuplicadosMasivos(
  idsSectores,
  fechaHoraMedicion,
  tx = prisma,
) {
  const registrosDuplicados = await tx.registro_temperatura.findMany({
    where: {
      id_sector_corral: {
        in: idsSectores,
      },
      fecha_hora_medicion: fechaHoraMedicion,
    },
    include: {
      sector_corral: {
        select: {
          codigo_sector: true,
        },
      },
    },
  });

  if (registrosDuplicados.length > 0) {
    const sectoresDuplicados = registrosDuplicados
      .map((registro) => registro.sector_corral?.codigo_sector)
      .filter(Boolean)
      .join(", ");

    throw createError(
      `Ya existen registros de temperatura para la misma fecha y hora en los sectores: ${sectoresDuplicados}`,
      409,
    );
  }
}

async function validarRegistrosDuplicadosGrupo(
  idsSectores,
  fechaHoraMedicion,
  idsRegistrosIgnorados,
  tx = prisma,
) {
  const registrosDuplicados = await tx.registro_temperatura.findMany({
    where: {
      id_sector_corral: {
        in: idsSectores,
      },
      fecha_hora_medicion: fechaHoraMedicion,
      NOT: {
        id_registro_temperatura: {
          in: idsRegistrosIgnorados,
        },
      },
    },
    include: {
      sector_corral: {
        select: {
          codigo_sector: true,
        },
      },
    },
  });

  if (registrosDuplicados.length > 0) {
    const sectoresDuplicados = registrosDuplicados
      .map((registro) => registro.sector_corral?.codigo_sector)
      .filter(Boolean)
      .join(", ");

    throw createError(
      `Ya existen registros de temperatura para la misma fecha y hora en los sectores: ${sectoresDuplicados}`,
      409,
    );
  }
}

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

async function obtenerRegistrosTemperatura(filters = {}) {
  const { busqueda, corral, sector, fechaInicio, fechaFin } = filters;

  const where = {};

  if (sector) {
    where.id_sector_corral = toBigInt(sector, "sector");
  }

  if (corral) {
    where.sector_corral = {
      id_corral: toBigInt(corral, "corral"),
    };
  }

  if (fechaInicio || fechaFin) {
    where.fecha_hora_medicion = {};

    if (fechaInicio) {
      const fechaInicioDate = new Date(fechaInicio);

      if (Number.isNaN(fechaInicioDate.getTime())) {
        throw createError("La fecha de inicio no es válida");
      }

      where.fecha_hora_medicion.gte = fechaInicioDate;
    }

    if (fechaFin) {
      const fechaFinDate = new Date(fechaFin);

      if (Number.isNaN(fechaFinDate.getTime())) {
        throw createError("La fecha final no es válida");
      }

      where.fecha_hora_medicion.lte = fechaFinDate;
    }
  }

  if (busqueda) {
    where.OR = [
      {
        sector_corral: {
          codigo_sector: {
            contains: busqueda,
            mode: "insensitive",
          },
        },
      },
      {
        sector_corral: {
          corral: {
            codigo: {
              contains: busqueda,
              mode: "insensitive",
            },
          },
        },
      },
      {
        usuario: {
          nombre: {
            contains: busqueda,
            mode: "insensitive",
          },
        },
      },
      {
        usuario: {
          apellido: {
            contains: busqueda,
            mode: "insensitive",
          },
        },
      },
    ];
  }

  const registros = await prisma.registro_temperatura.findMany({
    where,
    include: {
      detalle_temperatura: {
        orderBy: {
          id_detalle_temperatura: "asc",
        },
      },
      sector_corral: {
        include: {
          corral: {
            select: {
              id_corral: true,
              codigo: true,
              ubicacion: true,
              estado_corral: {
                select: {
                  nombre: true,
                },
              },
            },
          },
          nido: {
            select: {
              id_nido: true,
              codigo_nido: true,
              estado_nido: {
                select: {
                  nombre: true,
                },
              },
            },
          },
        },
      },
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
      alertas: {
        select: {
          id_alerta: true,
          nivel: true,
          estado: true,
          titulo: true,
        },
      },
    },
    orderBy: {
      fecha_hora_medicion: "desc",
    },
  });

  const registrosFormateados = registros.map((registro) => {
    const detalles = registro.detalle_temperatura || [];
    const promedio = calcularPromedioTemperatura(detalles);
    const promedioRedondeado = Number(promedio.toFixed(2));
    const estadoTemperatura = getEstadoGeneralTemperatura(promedio);

    return {
      ...registro,

      id: registro.id_registro_temperatura,
      fechaHoraMedicion: registro.fecha_hora_medicion,
      fechaRegistro: registro.fecha_registro,
      observaciones: registro.observaciones,

      corral: {
        id: registro.sector_corral?.corral?.id_corral || null,
        codigo: registro.sector_corral?.corral?.codigo || "Sin corral",
        ubicacion: registro.sector_corral?.corral?.ubicacion || "",
        estado:
          registro.sector_corral?.corral?.estado_corral?.nombre || "Sin estado",
      },

      sector: {
        id: registro.sector_corral?.id_sector_corral || null,
        codigo: registro.sector_corral?.codigo_sector || "Sin sector",
        fila: registro.sector_corral?.fila || "",
        columna: registro.sector_corral?.columna || "",
      },

      nido: registro.sector_corral?.nido?.[0]
        ? {
            id: registro.sector_corral.nido[0].id_nido,
            codigo: registro.sector_corral.nido[0].codigo_nido,
            estado:
              registro.sector_corral.nido[0].estado_nido?.nombre ||
              "Sin estado",
          }
        : null,

      usuarioRegistro: registro.usuario
        ? `${registro.usuario.nombre} ${registro.usuario.apellido}`
        : "Sin usuario",

      promedio: promedioRedondeado,
      promedio_temperatura: promedioRedondeado,
      total_mediciones: detalles.length,
      estado: estadoTemperatura,

      mediciones: detalles.map((detalle) => ({
        id: detalle.id_detalle_temperatura,
        profundidad: Number(detalle.profundidad_cm),
        profundidadCm: Number(detalle.profundidad_cm),
        temperatura: Number(detalle.temperatura),
        orden: detalle.orden_medicion,
        ordenMedicion: detalle.orden_medicion,
      })),

      tieneAlertaActiva: registro.alertas?.some((alerta) =>
        ["pendiente", "en_proceso"].includes(alerta.estado),
      ),
    };
  });

  return serializeBigInt(registrosFormateados);
}

async function obtenerResumenTemperaturas() {
  const { inicio, fin } = getInicioFinDiaActual();

  const registrosHoy = await prisma.registro_temperatura.count({
    where: {
      fecha_hora_medicion: {
        gte: inicio,
        lte: fin,
      },
    },
  });

  const registros = await prisma.registro_temperatura.findMany({
    include: {
      detalle_temperatura: true,
      alertas: true,
    },
  });

  const todasLasMediciones = registros.flatMap(
    (registro) => registro.detalle_temperatura || [],
  );

  const totalMediciones = todasLasMediciones.length;

  const promedioGeneral =
    totalMediciones > 0
      ? todasLasMediciones.reduce((total, item) => {
          return total + Number(item.temperatura || 0);
        }, 0) / totalMediciones
      : 0;

  const fueraRango = registros.filter((registro) => {
    return registro.alertas?.some((alerta) =>
      ["pendiente", "en_proceso"].includes(alerta.estado),
    );
  }).length;

  const temperaturaMaxima =
    totalMediciones > 0
      ? Math.max(...todasLasMediciones.map((item) => Number(item.temperatura)))
      : 0;

  const temperaturaMinima =
    totalMediciones > 0
      ? Math.min(...todasLasMediciones.map((item) => Number(item.temperatura)))
      : 0;

  const promedioRedondeado = Number(promedioGeneral.toFixed(1));
  const estadoGeneral = getEstadoGeneralTemperatura(promedioRedondeado);

  return serializeBigInt({
    registrosHoy,
    totalRegistros: registros.length,
    totalMediciones,
    promedioGeneral: promedioRedondeado,
    temperaturaMaxima,
    temperaturaMinima,
    fueraRango,
    registrosConAlerta: fueraRango,
    estadoGeneral,
  });
}

async function obtenerRegistroTemperaturaPorId(id) {
  const idRegistroTemperatura = toBigInt(id, "idRegistroTemperatura");

  const registro = await prisma.registro_temperatura.findUnique({
    where: {
      id_registro_temperatura: idRegistroTemperatura,
    },
    include: {
      detalle_temperatura: {
        orderBy: {
          id_detalle_temperatura: "asc",
        },
      },
      sector_corral: {
        include: {
          corral: {
            include: {
              estado_corral: true,
            },
          },
          nido: {
            include: {
              especie: true,
              estado_nido: true,
            },
          },
        },
      },
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
      alertas: true,
    },
  });

  if (!registro) {
    throw createError(
      "No se encontró el registro de temperatura solicitado",
      404,
    );
  }

  const promedio = calcularPromedioTemperatura(registro.detalle_temperatura);
  const promedioRedondeado = Number(promedio.toFixed(2));

  return serializeBigInt({
    ...registro,
    id: registro.id_registro_temperatura,
    fechaHoraMedicion: registro.fecha_hora_medicion,
    fechaRegistro: registro.fecha_registro,

    corral: {
      id: registro.sector_corral?.corral?.id_corral || null,
      codigo: registro.sector_corral?.corral?.codigo || "Sin corral",
      ubicacion: registro.sector_corral?.corral?.ubicacion || "",
      estado:
        registro.sector_corral?.corral?.estado_corral?.nombre || "Sin estado",
    },

    sector: {
      id: registro.sector_corral?.id_sector_corral || null,
      codigo: registro.sector_corral?.codigo_sector || "Sin sector",
      fila: registro.sector_corral?.fila || "",
      columna: registro.sector_corral?.columna || "",
    },

    nido: registro.sector_corral?.nido?.[0]
      ? {
          id: registro.sector_corral.nido[0].id_nido,
          codigo: registro.sector_corral.nido[0].codigo_nido,
          estado:
            registro.sector_corral.nido[0].estado_nido?.nombre || "Sin estado",
          especie:
            registro.sector_corral.nido[0].especie?.nombre_comun ||
            "Sin especie",
        }
      : null,

    usuarioRegistro: registro.usuario
      ? `${registro.usuario.nombre} ${registro.usuario.apellido}`
      : "Sin usuario",

    promedio: promedioRedondeado,
    promedio_temperatura: promedioRedondeado,
    total_mediciones: registro.detalle_temperatura.length,
    estado: getEstadoGeneralTemperatura(promedio),

    mediciones: registro.detalle_temperatura.map((detalle) => ({
      id: detalle.id_detalle_temperatura,
      profundidad: Number(detalle.profundidad_cm),
      profundidadCm: Number(detalle.profundidad_cm),
      temperatura: Number(detalle.temperatura),
      orden: detalle.orden_medicion,
      ordenMedicion: detalle.orden_medicion,
    })),
  });
}

async function crearRegistroTemperatura(data, usuarioAutenticado) {
  const idUsuario = getIdUsuarioAutenticado(usuarioAutenticado);

  const idCorralValue = data.idCorral ?? data.id_corral;

  if (!idCorralValue) {
    throw createError("El campo idCorral es obligatorio");
  }

  const idCorral = toBigInt(idCorralValue, "idCorral");
  const fechaHoraMedicion = validarFechaMedicion(data.fechaHoraMedicion);
  const observaciones = validarObservaciones(data.observaciones);
  const detalles = validarMediciones(data.mediciones);

  const corral = await validarCorralParaTemperatura(idCorral);
  const nidosActivos = await obtenerNidosActivosPorCorral(idCorral);

  const idsSectores = [
    ...new Set(nidosActivos.map((nido) => nido.id_sector_corral)),
  ];

  const registrosCreados = await prisma.$transaction(async (tx) => {
    await validarRegistrosDuplicadosMasivos(idsSectores, fechaHoraMedicion, tx);

    const nuevosRegistros = [];

    for (const nido of nidosActivos) {
      const nuevoRegistro = await tx.registro_temperatura.create({
        data: {
          id_sector_corral: nido.id_sector_corral,
          fecha_hora_medicion: fechaHoraMedicion,
          observaciones,
          registrado_por: idUsuario,
          detalle_temperatura: {
            create: detalles,
          },
        },
        include: {
          detalle_temperatura: true,
        },
      });

      nuevosRegistros.push(nuevoRegistro);
    }

    await crearAlertaTemperaturaCorral(
      tx,
      corral,
      detalles,
      nidosActivos.length,
      nuevosRegistros[0] || null,
    );

    return nuevosRegistros;
  });

  const promedio = calcularPromedioTemperatura(detalles);
  const nivelAlerta = obtenerNivelPorPromedio(promedio);

  return serializeBigInt({
    totalRegistrosCreados: registrosCreados.length,
    totalAlertasCreadas: nivelAlerta ? 1 : 0,
    idsRegistros: registrosCreados.map(
      (registro) => registro.id_registro_temperatura,
    ),
    registros: registrosCreados,
    nidosActualizados: nidosActivos.map((nido) => ({
      id_nido: nido.id_nido,
      codigo_nido: nido.codigo_nido,
      estado: nido.estado_nido?.nombre,
      id_sector_corral: nido.id_sector_corral,
      codigo_sector: nido.sector_corral?.codigo_sector,
    })),
  });
}

async function actualizarRegistroTemperatura(id, data, usuarioAutenticado) {
  const idRegistroTemperatura = toBigInt(id, "idRegistroTemperatura");
  getIdUsuarioAutenticado(usuarioAutenticado);

  const fechaHoraMedicion = validarFechaMedicion(data.fechaHoraMedicion);
  const observaciones = validarObservaciones(data.observaciones);
  const motivoCorreccion = validarMotivoCorreccion(data.motivoCorreccion);
  const detalles = validarMediciones(data.mediciones);

  const registroActual = await prisma.registro_temperatura.findUnique({
    where: {
      id_registro_temperatura: idRegistroTemperatura,
    },
    include: {
      sector_corral: {
        include: {
          corral: {
            include: {
              estado_corral: true,
            },
          },
          nido: {
            include: {
              estado_nido: true,
            },
          },
        },
      },
    },
  });

  if (!registroActual) {
    throw createError(
      "No se encontró el registro de temperatura solicitado",
      404,
    );
  }

  await validarRegistroDuplicado(
    registroActual.id_sector_corral,
    fechaHoraMedicion,
    prisma,
    idRegistroTemperatura,
  );

  const usuarioEditor = getNombreUsuario(usuarioAutenticado);

  const observacionesConCorreccion = construirObservacionesConCorreccion({
    observacionesBase: observaciones || registroActual.observaciones || "",
    motivoCorreccion,
    usuarioEditor,
  });

  const registroActualizado = await prisma.$transaction(async (tx) => {
    const registro = await tx.registro_temperatura.update({
      where: {
        id_registro_temperatura: idRegistroTemperatura,
      },
      data: {
        fecha_hora_medicion: fechaHoraMedicion,
        observaciones: observacionesConCorreccion,
      },
    });

    await tx.detalle_temperatura.deleteMany({
      where: {
        id_registro_temperatura: idRegistroTemperatura,
      },
    });

    await tx.detalle_temperatura.createMany({
      data: detalles.map((detalle) => ({
        id_registro_temperatura: idRegistroTemperatura,
        profundidad_cm: detalle.profundidad_cm,
        temperatura: detalle.temperatura,
        orden_medicion: detalle.orden_medicion,
      })),
    });

    await cancelarAlertasActivasTemperatura(tx, idRegistroTemperatura);

    await crearAlertaTemperatura(
      tx,
      registro,
      registroActual.sector_corral,
      detalles,
    );

    return registro;
  });

  return obtenerRegistroTemperaturaPorId(
    registroActualizado.id_registro_temperatura,
  );
}

async function actualizarGrupoRegistrosTemperatura(data, usuarioAutenticado) {
  getIdUsuarioAutenticado(usuarioAutenticado);

  const idsRegistros = validarIdsRegistrosGrupo(data.idsRegistros);

  const fechaHoraMedicion = validarFechaMedicion(data.fechaHoraMedicion);
  const observaciones = validarObservaciones(data.observaciones);
  const motivoCorreccion = validarMotivoCorreccion(data.motivoCorreccion);
  const detalles = validarMediciones(data.mediciones);

  const { registros, corral } = await obtenerRegistrosGrupo(idsRegistros);

  const idsSectores = [
    ...new Set(registros.map((registro) => registro.id_sector_corral)),
  ];

  const usuarioEditor = getNombreUsuario(usuarioAutenticado);

  const observacionesBase = observaciones || registros[0]?.observaciones || "";

  const observacionesConCorreccion = construirObservacionesConCorreccion({
    observacionesBase,
    motivoCorreccion,
    usuarioEditor,
  });

  const registrosActualizados = await prisma.$transaction(async (tx) => {
    await validarRegistrosDuplicadosGrupo(
      idsSectores,
      fechaHoraMedicion,
      idsRegistros,
      tx,
    );

    await tx.registro_temperatura.updateMany({
      where: {
        id_registro_temperatura: {
          in: idsRegistros,
        },
      },
      data: {
        fecha_hora_medicion: fechaHoraMedicion,
        observaciones: observacionesConCorreccion,
      },
    });

    await tx.detalle_temperatura.deleteMany({
      where: {
        id_registro_temperatura: {
          in: idsRegistros,
        },
      },
    });

    const nuevosDetalles = idsRegistros.flatMap((idRegistroTemperatura) => {
      return detalles.map((detalle) => ({
        id_registro_temperatura: idRegistroTemperatura,
        profundidad_cm: detalle.profundidad_cm,
        temperatura: detalle.temperatura,
        orden_medicion: detalle.orden_medicion,
      }));
    });

    await tx.detalle_temperatura.createMany({
      data: nuevosDetalles,
    });

    await cancelarAlertasActivasGrupoTemperatura(
      tx,
      idsRegistros,
      corral.id_corral,
    );

    const registroReferencia = await tx.registro_temperatura.findFirst({
      where: {
        id_registro_temperatura: {
          in: idsRegistros,
        },
      },
      orderBy: {
        id_registro_temperatura: "asc",
      },
    });

    await crearAlertaTemperaturaCorral(
      tx,
      corral,
      detalles,
      registros.length,
      registroReferencia,
    );

    return tx.registro_temperatura.findMany({
      where: {
        id_registro_temperatura: {
          in: idsRegistros,
        },
      },
      include: {
        detalle_temperatura: {
          orderBy: {
            id_detalle_temperatura: "asc",
          },
        },
        sector_corral: {
          include: {
            corral: {
              include: {
                estado_corral: true,
              },
            },
            nido: {
              include: {
                estado_nido: true,
              },
            },
          },
        },
      },
      orderBy: {
        id_registro_temperatura: "asc",
      },
    });
  });

  const promedio = calcularPromedioTemperatura(detalles);
  const promedioRedondeado = Number(promedio.toFixed(2));
  const nivelAlerta = obtenerNivelPorPromedio(promedio);

  return serializeBigInt({
    totalRegistrosActualizados: registrosActualizados.length,
    totalAlertasCreadas: nivelAlerta ? 1 : 0,
    promedio: promedioRedondeado,
    estado: getEstadoGeneralTemperatura(promedio),
    corral: {
      id: corral.id_corral,
      codigo: corral.codigo,
      ubicacion: corral.ubicacion,
      estado: corral.estado_corral?.nombre || "Sin estado",
    },
    idsRegistros: registrosActualizados.map(
      (registro) => registro.id_registro_temperatura,
    ),
    sectoresActualizados: registrosActualizados.map((registro) => ({
      id_sector_corral: registro.id_sector_corral,
      codigo_sector: registro.sector_corral?.codigo_sector,
      nido: registro.sector_corral?.nido?.[0]
        ? {
            id_nido: registro.sector_corral.nido[0].id_nido,
            codigo_nido: registro.sector_corral.nido[0].codigo_nido,
            estado:
              registro.sector_corral.nido[0].estado_nido?.nombre ||
              "Sin estado",
          }
        : null,
    })),
  });
}

async function eliminarRegistroTemperatura(id) {
  const idRegistroTemperatura = toBigInt(id, "idRegistroTemperatura");

  const registro = await prisma.registro_temperatura.findUnique({
    where: {
      id_registro_temperatura: idRegistroTemperatura,
    },
    select: {
      id_registro_temperatura: true,
    },
  });

  if (!registro) {
    throw createError(
      "No se encontró el registro de temperatura solicitado",
      404,
    );
  }

  await prisma.registro_temperatura.delete({
    where: {
      id_registro_temperatura: idRegistroTemperatura,
    },
  });

  return serializeBigInt({
    id_registro_temperatura: idRegistroTemperatura,
  });
}

async function obtenerUltimaTemperaturaPorCorral(idCorral) {
  const registros = await prisma.registro_temperatura.findMany({
    where: {
      sector_corral: {
        id_corral: BigInt(idCorral),
      },
    },
    orderBy: {
      fecha_hora_medicion: "desc",
    },
    take: 50,
    include: {
      detalle_temperatura: true,
      sector_corral: true,
    },
  });

  if (!registros.length) return null;

  const ultimaFecha = registros[0].fecha_hora_medicion;

  const registrosUltimaMedicion = registros.filter(
    (registro) =>
      registro.fecha_hora_medicion.getTime() === ultimaFecha.getTime()
  );

  const detalles = registrosUltimaMedicion.flatMap(
    (registro) => registro.detalle_temperatura || []
  );

  const promedio = calcularPromedioTemperatura(detalles);

  return serializeBigInt({
    fecha_hora_medicion: ultimaFecha,
    promedio: Number(promedio.toFixed(1)),
    total_registros: registrosUltimaMedicion.length,
    total_mediciones: detalles.length,
  });
}

module.exports = {
  obtenerRegistrosTemperatura,
  obtenerResumenTemperaturas,
  obtenerRegistroTemperaturaPorId,
  crearRegistroTemperatura,
  actualizarRegistroTemperatura,
  actualizarGrupoRegistrosTemperatura,
  eliminarRegistroTemperatura,
  obtenerUltimaTemperaturaPorCorral,
};
