export const buildTemperaturaPayload = ({ formData, mediciones }) => {
  return {
    idSectorCorral: formData.idSector,
    fechaHoraMedicion:
      formData.fechaHoraMedicion || new Date().toISOString(),
    observaciones: formData.observaciones,
    registradoPor: 1,
    mediciones: mediciones.map((medicion) => ({
      profundidadCm: medicion.profundidad,
      temperatura: medicion.temperatura,
      ordenMedicion: medicion.orden,
    })),
  };
};