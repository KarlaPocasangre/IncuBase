const prisma = require("../config/prisma");

const TOTAL_FILAS_CORRAL = 6;
const TOTAL_COLUMNAS_CORRAL = 8;

const serializeBigInt = (data) => {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? value.toString() : value,
    ),
  );
};

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const normalizeText = (value) => {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
};

const getNumeroFila = (fila) => {
  const filas = {
    A: 1,
    B: 2,
    C: 3,
    D: 4,
    E: 5,
    F: 6,
  };

  return filas[String(fila).toUpperCase()] || Number(fila);
};

const toNumber = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  return Number(value);
};

const validarNumeroPositivo = (value, fieldName) => {
  const numberValue = toNumber(value);

  if (numberValue === null || Number.isNaN(numberValue)) {
    throw createError(
      `${fieldName} es obligatorio y debe ser un número válido.`,
    );
  }

  if (numberValue <= 0) {
    throw createError(`${fieldName} debe ser mayor que cero.`);
  }

  return numberValue;
};

const validarEnteroPositivo = (value, fieldName) => {
  const numberValue = validarNumeroPositivo(value, fieldName);

  if (!Number.isInteger(numberValue)) {
    throw createError(`${fieldName} debe ser un número entero.`);
  }

  return numberValue;
};

const validarNumeroOpcionalNoNegativo = (value, fieldName) => {
  const numberValue = toNumber(value);

  if (numberValue === null) {
    return null;
  }

  if (Number.isNaN(numberValue)) {
    throw createError(`${fieldName} debe ser un número válido.`);
  }

  if (numberValue < 0) {
    throw createError(`${fieldName} no puede ser negativo.`);
  }

  return numberValue;
};

const validarFechaObligatoria = (value, fieldName) => {
  if (!value) {
    throw createError(`${fieldName} es obligatoria.`);
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw createError(`${fieldName} no es válida.`);
  }

  return date;
};

const validarDatosNido = (data) => {
  if (!data.idEspecie) {
    throw createError("Debes seleccionar la especie del nido.");
  }

  if (!data.idCorral) {
    throw createError("Debes seleccionar un corral.");
  }

  if (!data.fila || !data.columna) {
    throw createError("Debes seleccionar una posición para el nido.");
  }

  const filaNumero = getNumeroFila(data.fila);
  const columnaNumero = Number(data.columna);

  if (!Number.isInteger(filaNumero) || filaNumero <= 0) {
    throw createError("La fila seleccionada no es válida.");
  }

  if (!Number.isInteger(columnaNumero) || columnaNumero <= 0) {
    throw createError("La columna seleccionada no es válida.");
  }

  if (filaNumero > TOTAL_FILAS_CORRAL) {
    throw createError("La fila seleccionada está fuera del rango permitido.");
  }

  if (columnaNumero > TOTAL_COLUMNAS_CORRAL) {
    throw createError(
      "La columna seleccionada está fuera del rango permitido.",
    );
  }

  const cantidadHuevos = validarEnteroPositivo(
    data.cantidadHuevos,
    "La cantidad de huevos",
  );

  const profundidadNido = validarNumeroPositivo(
    data.profundidadNido,
    "La profundidad del nido",
  );

  const largoCaparazon = validarNumeroOpcionalNoNegativo(
    data.largoCaparazon,
    "El largo del caparazón",
  );

  const anchoCaparazon = validarNumeroOpcionalNoNegativo(
    data.anchoCaparazon,
    "El ancho del caparazón",
  );

  const fechaHoraDesove = validarFechaObligatoria(
    data.fechaHoraDesove,
    "La fecha y hora del desove",
  );

  const fechaHoraSiembra = validarFechaObligatoria(
    data.fechaHoraSiembra,
    "La fecha y hora de siembra",
  );

  if (fechaHoraSiembra < fechaHoraDesove) {
    throw createError(
      "La fecha de siembra no puede ser menor que la fecha de desove.",
    );
  }

  return {
    filaNumero,
    columnaNumero,
    cantidadHuevos,
    profundidadNido,
    largoCaparazon,
    anchoCaparazon,
    fechaHoraDesove,
    fechaHoraSiembra,
  };
};

const validarCorralActivo = async (idCorral) => {
  const corral = await prisma.corral.findUnique({
    where: {
      id_corral: Number(idCorral),
    },
    include: {
      estado_corral: true,
    },
  });

  if (!corral) {
    throw createError("El corral seleccionado no existe.", 404);
  }

  const estadoCorral = normalizeText(corral.estado_corral?.nombre);

  if (estadoCorral !== "activo") {
    throw createError(
      "No se puede registrar un nido en un corral que no está activo.",
      400,
    );
  }

  return corral;
};

const esCasillaClara = (fila, columna) => {
  return (Number(fila) + Number(columna)) % 2 === 0;
};

const nidoEstaActivo = (nido) => {
  const estado = normalizeText(nido.estado_nido?.nombre);

  return estado !== "exhumado";
};

const getClavePosicion = (fila, columna) => {
  return `${Number(fila)}-${Number(columna)}`;
};

const obtenerSectoresDelCorral = async (idCorral) => {
  return prisma.sector_corral.findMany({
    where: {
      id_corral: Number(idCorral),
    },
    include: {
      nido: {
        include: {
          estado_nido: true,
        },
      },
    },
  });
};

const validarSectorDisponible = async (idSectorCorral) => {
  const nidoExistente = await prisma.nido.findFirst({
    where: {
      id_sector_corral: Number(idSectorCorral),
    },
    include: {
      estado_nido: true,
    },
  });

  if (nidoExistente && nidoEstaActivo(nidoExistente)) {
    throw createError(
      "La posición seleccionada ya tiene un nido registrado.",
      400,
    );
  }
};

const validarProtocoloLlenado = async ({
  idCorral,
  filaSeleccionada,
  columnaSeleccionada,
}) => {
  const casillaSeleccionadaEsClara = esCasillaClara(
    filaSeleccionada,
    columnaSeleccionada,
  );

  if (casillaSeleccionadaEsClara) {
    return;
  }

  const sectores = await obtenerSectoresDelCorral(idCorral);

  const posicionesOcupadas = new Set();

  sectores.forEach((sector) => {
    const tieneNidoActivo = sector.nido?.some((nido) => nidoEstaActivo(nido));

    if (tieneNidoActivo) {
      posicionesOcupadas.add(getClavePosicion(sector.fila, sector.columna));
    }
  });

  let hayCasillaClaraDisponible = false;

  for (let fila = 1; fila <= TOTAL_FILAS_CORRAL; fila += 1) {
    for (let columna = 1; columna <= TOTAL_COLUMNAS_CORRAL; columna += 1) {
      const posicionEsClara = esCasillaClara(fila, columna);

      if (!posicionEsClara) {
        continue;
      }

      const clave = getClavePosicion(fila, columna);
      const estaOcupada = posicionesOcupadas.has(clave);

      if (!estaOcupada) {
        hayCasillaClaraDisponible = true;
        break;
      }
    }

    if (hayCasillaClaraDisponible) {
      break;
    }
  }

  if (hayCasillaClaraDisponible) {
    throw createError(
      "Por protocolo de llenado, primero debes ocupar todas las casillas claras disponibles antes de seleccionar una casilla alterna.",
      400,
    );
  }
};

const generarCodigoNido = async () => {
  const ultimoNido = await prisma.nido.findFirst({
    orderBy: {
      id_nido: "desc",
    },
  });

  const siguienteNumero = ultimoNido ? Number(ultimoNido.id_nido) + 1 : 1;

  return `NID-${String(siguienteNumero).padStart(4, "0")}`;
};

const crearNido = async (data) => {
  const datosValidados = validarDatosNido(data);

  await validarCorralActivo(data.idCorral);

  await validarProtocoloLlenado({
    idCorral: data.idCorral,
    filaSeleccionada: datosValidados.filaNumero,
    columnaSeleccionada: datosValidados.columnaNumero,
  });

  const codigoSector = `C${data.idCorral}-${String(data.fila).toUpperCase()}-${String(
    datosValidados.columnaNumero,
  ).padStart(2, "0")}`;

  let sector = await prisma.sector_corral.findFirst({
    where: {
      id_corral: Number(data.idCorral),
      fila: datosValidados.filaNumero,
      columna: datosValidados.columnaNumero,
    },
  });

  if (!sector) {
    sector = await prisma.sector_corral.create({
      data: {
        id_corral: Number(data.idCorral),
        fila: datosValidados.filaNumero,
        columna: datosValidados.columnaNumero,
        codigo_sector: codigoSector,
      },
    });
  }

  await validarSectorDisponible(sector.id_sector_corral);

  const nido = await prisma.nido.create({
    data: {
      codigo_nido: await generarCodigoNido(),
      id_especie: Number(data.idEspecie),
      registrado_por: Number(data.registradoPor || 1),
      id_sector_corral: Number(sector.id_sector_corral),

      fecha_hora_desove: datosValidados.fechaHoraDesove,
      fecha_hora_siembra: datosValidados.fechaHoraSiembra,

      procedencia_exacta: data.procedenciaExacta || null,

      largo_caparazon: datosValidados.largoCaparazon,
      ancho_caparazon: datosValidados.anchoCaparazon,

      profundidad_nido: datosValidados.profundidadNido,
      cantidad_huevos: datosValidados.cantidadHuevos,

      id_estado_nido: Number(data.idEstadoNido || 1),
    },
    include: {
      estado_nido: true,
      especie: true,
      eclosion: true,
      exhumacion: true,
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
      sector_corral: {
        include: {
          corral: true,
        },
      },
    },
  });

  return serializeBigInt(nido);
};

const obtenerNidos = async () => {
  const nidos = await prisma.nido.findMany({
    include: {
      estado_nido: true,
      especie: true,
      eclosion: true,
      exhumacion: true,
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
      sector_corral: {
        include: {
          corral: true,
        },
      },
    },
    orderBy: {
      id_nido: "asc",
    },
  });

  return serializeBigInt(nidos);
};

const obtenerNidosPorCorral = async (idCorral) => {
  const nidos = await prisma.nido.findMany({
    where: {
      sector_corral: {
        id_corral: Number(idCorral),
      },
    },
    include: {
      estado_nido: true,
      especie: true,
      eclosion: true,
      exhumacion: true,
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
      sector_corral: {
        include: {
          corral: true,
        },
      },
    },
    orderBy: {
      id_nido: "asc",
    },
  });

  return serializeBigInt(nidos);
};

const buscarNidoPorCodigo = async (codigoNido) => {
  if (!codigoNido) {
    throw createError("Debes ingresar un código de nido.", 400);
  }

  const nido = await prisma.nido.findFirst({
    where: {
      codigo_nido: {
        equals: codigoNido,
        mode: "insensitive",
      },
    },
    include: {
      estado_nido: true,
      especie: true,
      eclosion: true,
      exhumacion: true,
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
      sector_corral: {
        include: {
          corral: {
            include: {
              estado_corral: true,
              tipo_corral: true,
            },
          },
        },
      },
    },
  });

  if (!nido) {
    throw createError("No se encontró un nido con ese código.", 404);
  }

  return serializeBigInt(nido);
};

const eliminarNido = async (idNido) => {
  const nidoExiste = await prisma.nido.findUnique({
    where: {
      id_nido: Number(idNido),
    },
  });

  if (!nidoExiste) {
    throw createError("Nido no encontrado", 404);
  }

  const nido = await prisma.nido.delete({
    where: {
      id_nido: Number(idNido),
    },
  });

  return serializeBigInt(nido);
};

module.exports = {
  obtenerNidos,
  obtenerNidosPorCorral,
  crearNido,
  buscarNidoPorCodigo,
  eliminarNido,
};
