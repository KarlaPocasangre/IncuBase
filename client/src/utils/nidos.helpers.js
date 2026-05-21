export const buildNidoPayload = (form) => {
  return {
    codigoNido: `N-${Date.now()}`,

    idEspecie: Number(form.especie),
    registradoPor: 1,

    idCorral: Number(form.corral),
    fila: form.posicion?.fila,
    columna: Number(form.posicion?.col),

    fechaHoraDesove: form.fechaDesove,
    fechaHoraSiembra: form.fechaSiembra,

    procedenciaExacta: form.procedencia,

    largoCaparazon: form.largoCurvo || null,
    anchoCaparazon: form.anchoCurvo || null,

    profundidadNido: Number(form.profundidadNido),
    cantidadHuevos: Number(form.cantidadHuevos),

    idEstadoNido: 1,
  };
};
