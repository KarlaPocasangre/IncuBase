const prisma = require("../../config/prisma");

const {
  TOTAL_FILAS_CORRAL,
  TOTAL_COLUMNAS_CORRAL,
  createError,
  esCasillaClara,
  nidoEstaActivo,
  getClavePosicion,
} = require("./helpers");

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

module.exports = {
  obtenerSectoresDelCorral,
  validarSectorDisponible,
  validarProtocoloLlenado,
};