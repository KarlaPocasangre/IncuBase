const prisma = require("../../config/prisma");

const { serializeBigInt } = require("./helpers");

const {
  validarUsuarioAutenticado,
  validarDatosNido,
} = require("./validations");

const {
  validarCorralActivo,
  obtenerEstadoEnIncubacion,
} = require("./estado");

const {
  validarSectorDisponible,
  validarProtocoloLlenado,
} = require("./sectores");

const generarCodigoNido = async () => {
  const ultimoNido = await prisma.nido.findFirst({
    orderBy: {
      id_nido: "desc",
    },
  });

  const siguienteNumero = ultimoNido ? Number(ultimoNido.id_nido) + 1 : 1;

  return `NID-${String(siguienteNumero).padStart(4, "0")}`;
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

  return serializeBigInt(nido);
};

module.exports = {
  generarCodigoNido,
  crearNido,
};