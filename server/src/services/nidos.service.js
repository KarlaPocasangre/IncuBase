const prisma = require("../config/prisma");

const { actualizarNidosProximosAEclosion } = require("./nidosEstado.service");

const { ESTADOS_NIDO } = require("../constants/nidos.constants");

const TOTAL_FILAS_CORRAL = 6;
const TOTAL_COLUMNAS_CORRAL = 8;
const TOTAL_POSICIONES_CORRAL = TOTAL_FILAS_CORRAL * TOTAL_COLUMNAS_CORRAL;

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

const validarUsuarioAutenticado = (usuarioAutenticado) => {
  const idUsuario = Number(usuarioAutenticado?.id_usuario);

  if (!idUsuario || Number.isNaN(idUsuario)) {
    throw createError("Usuario autenticado no válido.", 401);
  }

  return idUsuario;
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

const obtenerEstadoEnIncubacion = async () => {
  const estadoEnIncubacion = await prisma.estado_nido.findUnique({
    where: {
      nombre: ESTADOS_NIDO.EN_INCUBACION,
    },
  });

  if (!estadoEnIncubacion) {
    throw createError("No existe el estado de nido: En incubación.", 500);
  }

  return estadoEnIncubacion;
};

const obtenerEstadoAnulado = async () => {
  const estadoAnulado = await prisma.estado_nido.findUnique({
    where: {
      nombre: ESTADOS_NIDO.ANULADO,
    },
  });

  if (!estadoAnulado) {
    throw createError("No existe el estado de nido: Anulado.", 500);
  }

  return estadoAnulado;
};

const esCasillaClara = (fila, columna) => {
  return (Number(fila) + Number(columna)) % 2 === 0;
};

const nidoEstaActivo = (nido) => {
  const estado = normalizeText(nido.estado_nido?.nombre);

  return estado !== "exhumado" && estado !== "anulado";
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

const validarSectorDisponible = async (
  idSectorCorral,
  idNidoIgnorado = null,
) => {
  const nidosExistentes = await prisma.nido.findMany({
    where: {
      id_sector_corral: Number(idSectorCorral),
    },
    include: {
      estado_nido: true,
    },
  });

  const hayNidoActivo = nidosExistentes.some((nido) => {
    const esMismoNido =
      idNidoIgnorado && Number(nido.id_nido) === Number(idNidoIgnorado);

    return !esMismoNido && nidoEstaActivo(nido);
  });

  if (hayNidoActivo) {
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
  idNidoIgnorado = null,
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
    const tieneNidoActivo = sector.nido?.some((nido) => {
      const esMismoNido =
        idNidoIgnorado && Number(nido.id_nido) === Number(idNidoIgnorado);

      return !esMismoNido && nidoEstaActivo(nido);
    });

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

const cancelarAlertasPendientesDelNido = async (tx, idNido) => {
  await tx.alertas.updateMany({
    where: {
      id_nido: Number(idNido),
      estado: {
        in: ["pendiente", "en_proceso"],
      },
    },
    data: {
      estado: "cancelada",
      fecha_resolucion: new Date(),
    },
  });
};

const contarNidosActivosPorCorral = async (idCorral) => {
  return prisma.nido.count({
    where: {
      sector_corral: {
        id_corral: Number(idCorral),
      },
      estado_nido: {
        nombre: {
          notIn: ["Exhumado", "Anulado"],
        },
      },
    },
  });
};

const generarAlertaCorralLlenoSiAplica = async (idCorral) => {
  const idCorralNumber = Number(idCorral);

  if (!idCorralNumber || Number.isNaN(idCorralNumber)) {
    return;
  }

  const nidosActivos = await contarNidosActivosPorCorral(idCorralNumber);

  if (nidosActivos < TOTAL_POSICIONES_CORRAL) {
    return;
  }

  const tipoAlerta = await prisma.tipo_alerta.findUnique({
    where: {
      nombre: "Corral con capacidad máxima",
    },
  });

  if (!tipoAlerta) {
    throw createError(
      "No existe el tipo de alerta: Corral con capacidad máxima.",
      500,
    );
  }

  const alertaExistente = await prisma.alertas.findFirst({
    where: {
      id_corral: idCorralNumber,
      id_tipo_alerta: tipoAlerta.id_tipo_alerta,
      estado: {
        in: ["pendiente", "en_proceso"],
      },
    },
  });

  if (alertaExistente) {
    return;
  }

  const corral = await prisma.corral.findUnique({
    where: {
      id_corral: idCorralNumber,
    },
    select: {
      codigo: true,
    },
  });

  await prisma.alertas.create({
    data: {
      id_tipo_alerta: tipoAlerta.id_tipo_alerta,
      id_corral: idCorralNumber,
      nivel: "alta",
      titulo: "Corral con capacidad máxima",
      mensaje: `El corral ${
        corral?.codigo || "seleccionado"
      } alcanzó su capacidad máxima de ${TOTAL_POSICIONES_CORRAL} posiciones ocupadas.`,
      estado: "pendiente",
    },
  });
};

const crearNido = async (data, usuarioAutenticado) => {
  const idUsuario = validarUsuarioAutenticado(usuarioAutenticado);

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

  const estadoEnIncubacion = await obtenerEstadoEnIncubacion();

  const nido = await prisma.nido.create({
    data: {
      codigo_nido: await generarCodigoNido(),
      id_especie: Number(data.idEspecie),
      registrado_por: idUsuario,
      id_sector_corral: Number(sector.id_sector_corral),

      fecha_hora_desove: datosValidados.fechaHoraDesove,
      fecha_hora_siembra: datosValidados.fechaHoraSiembra,

      procedencia_exacta: data.procedenciaExacta || null,

      largo_caparazon: datosValidados.largoCaparazon,
      ancho_caparazon: datosValidados.anchoCaparazon,

      profundidad_nido: datosValidados.profundidadNido,
      cantidad_huevos: datosValidados.cantidadHuevos,

      id_estado_nido: estadoEnIncubacion.id_estado_nido,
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

  await generarAlertaCorralLlenoSiAplica(data.idCorral);

  return serializeBigInt(nido);
};

const obtenerNidos = async () => {
  await actualizarNidosProximosAEclosion();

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
  await actualizarNidosProximosAEclosion();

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
  await actualizarNidosProximosAEclosion();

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

const anularNido = async (idNido) => {
  const nido = await prisma.nido.findUnique({
    where: {
      id_nido: Number(idNido),
    },
    include: {
      estado_nido: true,
      eclosion: true,
      exhumacion: true,
    },
  });

  if (!nido) {
    throw createError("Nido no encontrado", 404);
  }

  const estadoActual = normalizeText(nido.estado_nido?.nombre);

  if (estadoActual === "anulado") {
    throw createError("Este nido ya se encuentra anulado.", 400);
  }

  if (estadoActual === "eclosionado") {
    throw createError(
      "No se puede anular este nido porque ya se encuentra eclosionado.",
      400,
    );
  }

  if (estadoActual === "exhumado") {
    throw createError(
      "No se puede anular este nido porque ya se encuentra exhumado.",
      400,
    );
  }

  if (nido.eclosion) {
    throw createError(
      "No se puede anular este nido porque ya tiene un nacimiento registrado.",
      400,
    );
  }

  if (nido.exhumacion) {
    throw createError(
      "No se puede anular este nido porque ya tiene una exhumación registrada.",
      400,
    );
  }

  const estadoAnulado = await obtenerEstadoAnulado();

  const nidoAnulado = await prisma.$transaction(async (tx) => {
    const actualizado = await tx.nido.update({
      where: {
        id_nido: Number(idNido),
      },
      data: {
        id_estado_nido: estadoAnulado.id_estado_nido,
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

    await cancelarAlertasPendientesDelNido(tx, idNido);

    return actualizado;
  });

  return serializeBigInt(nidoAnulado);
};

const obtenerNidoParaEdicion = async (idNido) => {
  const nido = await prisma.nido.findUnique({
    where: {
      id_nido: Number(idNido),
    },
    include: {
      estado_nido: true,
      eclosion: true,
      exhumacion: true,
      sector_corral: true,
    },
  });

  if (!nido) {
    throw createError("Nido no encontrado", 404);
  }

  return nido;
};

const puedeEditarAmpliamente = (nido) => {
  const estado = normalizeText(nido.estado_nido?.nombre);

  const estadosEditables = [
    normalizeText(ESTADOS_NIDO.REGISTRADO),
    normalizeText(ESTADOS_NIDO.EN_INCUBACION),
    normalizeText(ESTADOS_NIDO.PROXIMO_ECLOSION),
  ];

  return (
    estadosEditables.includes(estado) && !nido.eclosion && !nido.exhumacion
  );
};

const construirPayloadEdicionLimitada = (data) => {
  const camposPermitidos = [
    "procedenciaExacta",
    "largoCaparazon",
    "anchoCaparazon",
  ];

  const camposNoPermitidos = Object.keys(data).filter(
    (campo) => !camposPermitidos.includes(campo),
  );

  if (camposNoPermitidos.length > 0) {
    throw createError(
      `Este nido ya tiene eventos registrados, por lo que solo permite editar datos descriptivos. Campos no permitidos: ${camposNoPermitidos.join(", ")}.`,
      400,
    );
  }

  const payload = {};

  if (Object.prototype.hasOwnProperty.call(data, "procedenciaExacta")) {
    payload.procedencia_exacta = data.procedenciaExacta || null;
  }

  if (Object.prototype.hasOwnProperty.call(data, "largoCaparazon")) {
    payload.largo_caparazon = validarNumeroOpcionalNoNegativo(
      data.largoCaparazon,
      "El largo del caparazón",
    );
  }

  if (Object.prototype.hasOwnProperty.call(data, "anchoCaparazon")) {
    payload.ancho_caparazon = validarNumeroOpcionalNoNegativo(
      data.anchoCaparazon,
      "El ancho del caparazón",
    );
  }

  return payload;
};

const actualizarNido = async (idNido, data) => {
  const nidoActual = await obtenerNidoParaEdicion(idNido);

  const estadoActual = normalizeText(nidoActual.estado_nido?.nombre);

  if (estadoActual === "anulado") {
    throw createError("No se puede editar un nido anulado.", 400);
  }

  const edicionAmpliaPermitida = puedeEditarAmpliamente(nidoActual);

  if (!edicionAmpliaPermitida) {
    const payloadLimitado = construirPayloadEdicionLimitada(data);

    if (Object.keys(payloadLimitado).length === 0) {
      throw createError(
        "Este nido solo permite editar datos descriptivos como procedencia, largo o ancho del caparazón.",
        400,
      );
    }

    const nidoActualizado = await prisma.nido.update({
      where: {
        id_nido: Number(idNido),
      },
      data: payloadLimitado,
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

    return serializeBigInt(nidoActualizado);
  }

  const datosValidados = validarDatosNido(data);

  await validarCorralActivo(data.idCorral);

  await validarProtocoloLlenado({
    idCorral: data.idCorral,
    filaSeleccionada: datosValidados.filaNumero,
    columnaSeleccionada: datosValidados.columnaNumero,
    idNidoIgnorado: idNido,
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

  await validarSectorDisponible(sector.id_sector_corral, idNido);

  const nidoActualizado = await prisma.nido.update({
    where: {
      id_nido: Number(idNido),
    },
    data: {
      id_especie: Number(data.idEspecie),
      id_sector_corral: Number(sector.id_sector_corral),

      fecha_hora_desove: datosValidados.fechaHoraDesove,
      fecha_hora_siembra: datosValidados.fechaHoraSiembra,

      procedencia_exacta: data.procedenciaExacta || null,

      largo_caparazon: datosValidados.largoCaparazon,
      ancho_caparazon: datosValidados.anchoCaparazon,

      profundidad_nido: datosValidados.profundidadNido,
      cantidad_huevos: datosValidados.cantidadHuevos,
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

  await generarAlertaCorralLlenoSiAplica(data.idCorral);

  return serializeBigInt(nidoActualizado);
};

const eliminarNido = async () => {
  throw createError(
    "No se pueden eliminar nidos porque forman parte del historial del sistema. Usa la opción de anular registro.",
    405,
  );
};

module.exports = {
  obtenerNidos,
  obtenerNidosPorCorral,
  crearNido,
  buscarNidoPorCodigo,
  actualizarNido,
  anularNido,
  eliminarNido,
};
