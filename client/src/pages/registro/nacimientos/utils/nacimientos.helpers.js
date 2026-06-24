export const initialNacimientoForm = {
  nido: "",
  fechaEclosion: "",
  fechaLiberacion: "",
  responsableLiberacion: "",
  vivosDentro: "",
  vivosFuera: "",
  muertosDentro: "",
  muertosFuera: "",
  condicionMarea: "",
  observaciones: "",
};

export const camposNeonatos = [
  "vivosDentro",
  "vivosFuera",
  "muertosDentro",
  "muertosFuera",
];

export const getFechaHoraLocalActual = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const localDate = new Date(now.getTime() - offset * 60000);

  return localDate.toISOString().slice(0, 16);
};

export const calcularDiasIncubacion = (fechaSiembra, fechaEclosion) => {
  if (!fechaSiembra || !fechaEclosion) {
    return 0;
  }

  const inicio = new Date(fechaSiembra);
  const fin = new Date(fechaEclosion);

  if (Number.isNaN(inicio.getTime()) || Number.isNaN(fin.getTime())) {
    return 0;
  }

  const diferenciaMs = fin.getTime() - inicio.getTime();

  if (diferenciaMs < 0) {
    return 0;
  }

  return Math.floor(diferenciaMs / (1000 * 60 * 60 * 24));
};

export const formatNidosParaSelect = (data) => {
  const listaNidos = (data.nidos || data).filter((nido) => {
    const estado = nido.estado_nido?.nombre?.toLowerCase();

    return estado !== "eclosionado" && estado !== "exhumado";
  });

  return listaNidos.map((nido) => ({
    id: String(nido.id_nido),
    label: `${nido.codigo_nido} - ${
      nido.especie?.nombre_comun || "Sin especie"
    } (${nido.cantidad_huevos} huevos)`,
    huevos: Number(nido.cantidad_huevos || 0),
    especie: nido.especie?.nombre_comun || "Sin especie",
    fechaHoraSiembra: nido.fecha_hora_siembra,
    fechaHoraDesove: nido.fecha_hora_desove,
  }));
};

export const getCalculosNacimiento = (form, nidoSeleccionado) => {
  const vivosDentro = Number(form.vivosDentro) || 0;
  const vivosFuera = Number(form.vivosFuera) || 0;
  const muertosDentro = Number(form.muertosDentro) || 0;
  const muertosFuera = Number(form.muertosFuera) || 0;

  const totalVivos = vivosDentro + vivosFuera;
  const totalMuertos = muertosDentro + muertosFuera;
  const totalLiberados = totalVivos;
  const totalNacidos = totalVivos + totalMuertos;
  const huevos = nidoSeleccionado?.huevos || 0;

  const diasIncubacion = calcularDiasIncubacion(
    nidoSeleccionado?.fechaHoraSiembra,
    form.fechaEclosion,
  );

  const tasaSupervivencia =
    totalNacidos > 0 ? ((totalVivos / totalNacidos) * 100).toFixed(1) : "0.0";

  const tasaEclosion =
    huevos > 0 ? ((totalNacidos / huevos) * 100).toFixed(1) : "0.0";

  return {
    totalVivos,
    totalMuertos,
    totalLiberados,
    totalNacidos,
    tasaSupervivencia,
    tasaEclosion,
    huevos,
    diasIncubacion,
  };
};

export const buildEclosionPayload = (form) => ({
  idNido: form.nido,
  fechaHoraEclosion: form.fechaEclosion,
  fechaHoraLiberacion: form.fechaLiberacion,
  responsableLiberacion: form.responsableLiberacion,
  neonatosVivosDentroArena: form.vivosDentro,
  neonatosVivosFueraArena: form.vivosFuera,
  neonatosMuertosDentroArena: form.muertosDentro,
  neonatosMuertosFueraArena: form.muertosFuera,
  idCondicionMarea: form.condicionMarea,
  observaciones: form.observaciones,
});
