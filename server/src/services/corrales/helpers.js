const TOTAL_FILAS_CORRAL = 6;
const TOTAL_COLUMNAS_CORRAL = 8;

const serializeBigInt = (data) => {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
};

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const toBigInt = (value, fieldName) => {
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
};

const formatCorral = (corral) => {
  return {
    id_corral: corral.id_corral,
    id: corral.id_corral,
    codigo: corral.codigo,
    ubicacion: corral.ubicacion,
    fechaInstalacion: corral.fecha_instalacion,
    fechaCreacion: corral.fecha_creacion,
    idTipoCorral: corral.id_tipo_corral,
    idEstadoCorral: corral.id_estado_corral,
    tipo: corral.tipo_corral?.nombre || "Sin tipo",
    estado: corral.estado_corral?.nombre || "Sin estado",
    observaciones: corral.observaciones || "",
    creadoPor: corral.creado_por,

    usuario: corral.usuario
      ? {
          idUsuario: corral.usuario.id_usuario,
          nombre: corral.usuario.nombre,
          apellido: corral.usuario.apellido,
          email: corral.usuario.email,
        }
      : null,

    tipo_corral: corral.tipo_corral,
    estado_corral: corral.estado_corral,
    sectores: corral.sector_corral || [],
  };
};

const generarSectoresCorral = (idCorral, codigoCorral) => {
  const sectores = [];

  for (let fila = 1; fila <= TOTAL_FILAS_CORRAL; fila += 1) {
    for (let columna = 1; columna <= TOTAL_COLUMNAS_CORRAL; columna += 1) {
      sectores.push({
        id_corral: idCorral,
        fila,
        columna,
        codigo_sector: `${codigoCorral}-F${fila}-C${columna}`,
      });
    }
  }

  return sectores;
};

module.exports = {
  TOTAL_FILAS_CORRAL,
  TOTAL_COLUMNAS_CORRAL,
  serializeBigInt,
  createError,
  toBigInt,
  formatCorral,
  generarSectoresCorral,
};