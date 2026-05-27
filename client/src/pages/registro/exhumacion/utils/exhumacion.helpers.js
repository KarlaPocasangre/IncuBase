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

  return listaNidos.map((nido) => ({
    id: String(nido.id_nido),
    codigo: nido.codigo_nido,
    label: `${nido.codigo_nido} - ${
      nido.especie?.nombre_comun || "Sin especie"
    }`,
    especie: nido.especie?.nombre_comun || "Sin especie",
    fechaEclosion: nido.eclosion?.fecha_hora_eclosion || "Sin fecha",
    huevosIniciales: Number(nido.cantidad_huevos || 0),
    liberadosVivos:
      Number(nido.eclosion?.neonatos_vivos_fuera_arena || 0) +
      Number(nido.eclosion?.neonatos_vivos_dentro_arena || 0),
  }));
};

export const getResumenExhumacion = (form, nidoSeleccionado) => {
  const huevosIniciales = nidoSeleccionado?.huevosIniciales || 0;
  const liberadosVivos = nidoSeleccionado?.liberadosVivos || 0;

  const sinEclosionar =
    form.totalSinEclosionar !== ""
      ? Number(form.totalSinEclosionar) || 0
      : nidoSeleccionado
        ? Math.max(huevosIniciales - liberadosVivos, 0)
        : 0;

  const etapas = [
    form.huevosSinEmbrion,
    form.embrionesMuertos,
    form.huevosNoEclosionados,
    form.neonatosMuertosNido,
  ];

  const hayDatosEtapa = etapas.some((valor) => valor !== "");

  const embrionesMuertos = hayDatosEtapa
    ? etapas.reduce((total, valor) => total + (Number(valor) || 0), 0)
    : sinEclosionar;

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
  idTipoDepredador: form.tipoDepredador || null,
  cascaronesEclosionados: form.totalEclosiones,
  observaciones: form.observaciones,
  realizadoPor: 1,
});