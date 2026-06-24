const {
  TOTAL_FILAS_CORRAL,
  TOTAL_COLUMNAS_CORRAL,
  createError,
  getNumeroFila,
  toNumber,
} = require("./helpers");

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

module.exports = {
  validarNumeroPositivo,
  validarEnteroPositivo,
  validarNumeroOpcionalNoNegativo,
  validarFechaObligatoria,
  validarUsuarioAutenticado,
  validarDatosNido,
};