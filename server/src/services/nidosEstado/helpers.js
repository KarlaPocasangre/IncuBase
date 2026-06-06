function calcularDiasTranscurridos(fechaSiembra) {
  const fechaInicio = new Date(fechaSiembra);
  const fechaActual = new Date();

  const diferenciaMs = fechaActual.getTime() - fechaInicio.getTime();
  const dias = Math.floor(diferenciaMs / (1000 * 60 * 60 * 24));

  return dias;
}

module.exports = {
  calcularDiasTranscurridos,
};