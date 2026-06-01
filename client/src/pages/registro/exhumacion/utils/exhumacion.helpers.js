export const initialExhumacionForm = {
  nido: "",
  fechaExhumacion: "",
  totalSinEclosionar: "",
  cascarasVacias: "",
  huevosSinEmbrion: "",
  embrionesMuertos: "",
  huevosNoEclosionados: "",
  neonatosMuertosNido: "",
  evidenciaDepredacion: "",
  tipoDepredador: "",
  totalEclosiones: "",
  observaciones: "",
};

export const camposNumericosExhumacion = [
  "totalSinEclosionar",
  "cascarasVacias",
  "huevosSinEmbrion",
  "embrionesMuertos",
  "huevosNoEclosionados",
  "neonatosMuertosNido",
  "totalEclosiones",
];

export const getFechaHoraLocalActual = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const localDate = new Date(now.getTime() - offset * 60000);

  return localDate.toISOString().slice(0, 16);
};

export const formatNidosEclosionadosParaSelect = (data) => {
  const listaNidos = (data.nidos || data).filter((nido) => {
    const estado = nido.estado_nido?.nombre?.toLowerCase().trim();

    return estado === "eclosionado" && !nido.exhumacion;
  });

  return listaNidos.map((nido) => {
    const vivosFuera = Number(nido.eclosion?.neonatos_vivos_fuera_arena || 0);
    const vivosDentro = Number(nido.eclosion?.neonatos_vivos_dentro_arena || 0);

    return {
      id: String(nido.id_nido),
      codigo: nido.codigo_nido,
      label: `${nido.codigo_nido} - ${
        nido.especie?.nombre_comun || "Sin especie"
      }`,
      especie: nido.especie?.nombre_comun || "Sin especie",
      fechaEclosion: nido.eclosion?.fecha_hora_eclosion || "Sin fecha",
      huevosIniciales: Number(nido.cantidad_huevos || 0),
      liberadosVivos: vivosFuera + vivosDentro,
    };
  });
};

export const getResumenExhumacion = (form, nidoSeleccionado) => {
  const huevosIniciales = Number(nidoSeleccionado?.huevosIniciales || 0);
  const liberadosVivos = Number(nidoSeleccionado?.liberadosVivos || 0);

  const huevosSinEmbrion = Number(form.huevosSinEmbrion || 0);
  const embrionesMuertosCampo = Number(form.embrionesMuertos || 0);
  const huevosNoEclosionados = Number(form.huevosNoEclosionados || 0);
  const neonatosMuertosNido = Number(form.neonatosMuertosNido || 0);

  const sinEclosionar =
    Number(form.totalSinEclosionar || 0) ||
    huevosSinEmbrion + embrionesMuertosCampo + huevosNoEclosionados;

  const embrionesMuertos = embrionesMuertosCampo + neonatosMuertosNido;

  return {
    huevosIniciales,
    liberadosVivos,
    sinEclosionar,
    embrionesMuertos,
  };
};

export const buildExhumacionPayload = (form) => ({
  idNido: form.nido,
  fechaHoraExhumacion: form.fechaExhumacion,
  huevosSinEmbrion: form.huevosSinEmbrion,
  embrionesMuertos: form.embrionesMuertos,
  huevosNoEclosionados: form.huevosNoEclosionados,
  neonatosMuertosEnNido: form.neonatosMuertosNido,
  evidenciaDepredacion: form.evidenciaDepredacion === "si",
  idTipoDepredador:
    form.evidenciaDepredacion === "si" && form.tipoDepredador
      ? Number(form.tipoDepredador)
      : null,
  cascaronesEclosionados: form.totalEclosiones,
  observaciones: form.observaciones,
});
