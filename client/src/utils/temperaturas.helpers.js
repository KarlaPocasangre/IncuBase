export const TEMPERATURA_MINIMA = 0;
export const TEMPERATURA_MAXIMA = 60;

export const TEMPERATURA_NORMAL_MINIMA = 28;
export const TEMPERATURA_NORMAL_MAXIMA = 33;

export const MAX_OBSERVACIONES_TEMPERATURA = 500;

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function getMedicionesValidas(mediciones = []) {
  return mediciones.filter((medicion) => {
    const profundidad = Number(medicion.profundidad);
    const temperatura = Number(medicion.temperatura);
    const orden = medicion.orden || medicion.ordenMedicion;

    return (
      medicion.profundidad !== "" &&
      medicion.profundidad !== null &&
      medicion.profundidad !== undefined &&
      medicion.temperatura !== "" &&
      medicion.temperatura !== null &&
      medicion.temperatura !== undefined &&
      orden &&
      !Number.isNaN(profundidad) &&
      !Number.isNaN(temperatura) &&
      profundidad > 0 &&
      temperatura >= TEMPERATURA_MINIMA &&
      temperatura <= TEMPERATURA_MAXIMA
    );
  });
}

export function validarFormularioTemperatura(formData, mediciones = []) {
  if (!formData.idCorral) {
    return "Selecciona un corral activo.";
  }

  if (!formData.fechaHoraMedicion) {
    return "Selecciona la fecha y hora de medición.";
  }

  const fechaMedicion = new Date(formData.fechaHoraMedicion);

  if (Number.isNaN(fechaMedicion.getTime())) {
    return "La fecha y hora de medición no es válida.";
  }

  if (fechaMedicion > new Date()) {
    return "La fecha y hora de medición no puede ser futura.";
  }

  if (!Array.isArray(mediciones) || mediciones.length === 0) {
    return "Agrega al menos una medición de temperatura.";
  }

  for (let index = 0; index < mediciones.length; index += 1) {
    const medicion = mediciones[index];

    const profundidad = Number(medicion.profundidad);
    const temperatura = Number(medicion.temperatura);
    const orden = medicion.orden || medicion.ordenMedicion;

    if (
      medicion.profundidad === "" ||
      medicion.profundidad === null ||
      medicion.profundidad === undefined
    ) {
      return `La profundidad de la medición ${index + 1} es obligatoria.`;
    }

    if (Number.isNaN(profundidad) || profundidad <= 0) {
      return `La profundidad de la medición ${index + 1} debe ser mayor a 0.`;
    }

    if (
      medicion.temperatura === "" ||
      medicion.temperatura === null ||
      medicion.temperatura === undefined
    ) {
      return `La temperatura de la medición ${index + 1} es obligatoria.`;
    }

    if (
      Number.isNaN(temperatura) ||
      temperatura < TEMPERATURA_MINIMA ||
      temperatura > TEMPERATURA_MAXIMA
    ) {
      return `La temperatura de la medición ${
        index + 1
      } debe estar entre ${TEMPERATURA_MINIMA} y ${TEMPERATURA_MAXIMA} °C.`;
    }

    if (!orden || !String(orden).trim()) {
      return `El orden de la medición ${index + 1} es obligatorio.`;
    }
  }

  const ordenes = mediciones.map((medicion) =>
    normalizeText(medicion.orden || medicion.ordenMedicion),
  );

  const ordenesUnicas = new Set(ordenes);

  if (ordenes.length !== ordenesUnicas.size) {
    return "No puedes repetir el orden de medición.";
  }

  if (
    formData.observaciones &&
    formData.observaciones.length > MAX_OBSERVACIONES_TEMPERATURA
  ) {
    return `Las observaciones no deben superar los ${MAX_OBSERVACIONES_TEMPERATURA} caracteres.`;
  }

  return null;
}

export function buildTemperaturaPayload(formData, mediciones = []) {
  const medicionesValidas = getMedicionesValidas(mediciones);

  return {
    idCorral: Number(formData.idCorral),
    fechaHoraMedicion: formData.fechaHoraMedicion,
    observaciones: formData.observaciones?.trim() || null,
    mediciones: medicionesValidas.map((medicion) => ({
      profundidad: Number(medicion.profundidad),
      temperatura: Number(medicion.temperatura),
      ordenMedicion: medicion.orden || medicion.ordenMedicion,
    })),
  };
}

export function buildTemperaturaGrupoPayload(registroAgrupado, payload) {
  return {
    ...payload,
    idsRegistros: registroAgrupado?.idsRegistros || [],
  };
}

export function getPromedioMedicionesValidas(mediciones = []) {
  const medicionesValidas = getMedicionesValidas(mediciones);

  if (medicionesValidas.length === 0) return null;

  const total = medicionesValidas.reduce((acc, medicion) => {
    return acc + Number(medicion.temperatura);
  }, 0);

  return Number((total / medicionesValidas.length).toFixed(1));
}

export function getEstadoPromedioTemperatura(promedio) {
  if (promedio === null || promedio === undefined || Number.isNaN(promedio)) {
    return "sin_datos";
  }

  if (
    promedio < TEMPERATURA_NORMAL_MINIMA ||
    promedio > TEMPERATURA_NORMAL_MAXIMA
  ) {
    return "fuera_rango";
  }

  return "normal";
}
