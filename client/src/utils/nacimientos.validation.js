export function getCurrentDatetimeLocal() {
  const now = new Date();
  const timezoneOffset = now.getTimezoneOffset() * 60000;
  const localDate = new Date(now.getTime() - timezoneOffset);

  return localDate.toISOString().slice(0, 16);
}

export function formatDateToDatetimeLocal(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const timezoneOffset = date.getTimezoneOffset() * 60000;
  const localDate = new Date(date.getTime() - timezoneOffset);

  return localDate.toISOString().slice(0, 16);
}

function isValidDate(value) {
  if (!value) return false;

  const date = new Date(value);

  return !Number.isNaN(date.getTime());
}

function toInteger(value) {
  if (value === "" || value === null || value === undefined) return 0;

  return Number(value);
}

function validateNonNegativeInteger(value, fieldLabel, errors) {
  const numberValue = toInteger(value);

  if (Number.isNaN(numberValue)) {
    errors.push(`${fieldLabel} debe ser numérico.`);
    return 0;
  }

  if (!Number.isInteger(numberValue)) {
    errors.push(`${fieldLabel} debe ser un número entero.`);
    return numberValue;
  }

  if (numberValue < 0) {
    errors.push(`${fieldLabel} no puede ser negativo.`);
    return numberValue;
  }

  return numberValue;
}

export function validateNacimientoForm(formData, options = {}) {
  const errors = [];
  const now = new Date();

  const fechaHoraEclosion = formData.fechaHoraEclosion;
  const fechaHoraLiberacion = formData.fechaHoraLiberacion;

  if (!fechaHoraEclosion) {
    errors.push("La fecha de eclosión es obligatoria.");
  }

  if (fechaHoraEclosion && !isValidDate(fechaHoraEclosion)) {
    errors.push("La fecha de eclosión no es válida.");
  }

  if (fechaHoraLiberacion && !isValidDate(fechaHoraLiberacion)) {
    errors.push("La fecha de liberación no es válida.");
  }

  const fechaEclosionDate = fechaHoraEclosion
    ? new Date(fechaHoraEclosion)
    : null;

  const fechaLiberacionDate = fechaHoraLiberacion
    ? new Date(fechaHoraLiberacion)
    : null;

  if (fechaEclosionDate && fechaEclosionDate > now) {
    errors.push("La fecha de eclosión no puede ser futura.");
  }

  if (fechaLiberacionDate && fechaLiberacionDate > now) {
    errors.push("La fecha de liberación no puede ser futura.");
  }

  if (
    fechaEclosionDate &&
    fechaLiberacionDate &&
    fechaEclosionDate > fechaLiberacionDate
  ) {
    errors.push(
      "La fecha de eclosión no puede ser mayor que la fecha de liberación.",
    );
  }

  if (!formData.idCondicionMarea) {
    errors.push("Debe seleccionar una condición de marea.");
  }

  const responsableLiberacion = String(
    formData.responsableLiberacion || "",
  ).trim();

  if (fechaHoraLiberacion && !responsableLiberacion) {
    errors.push(
      "Debe indicar el responsable de liberación cuando hay fecha de liberación.",
    );
  }

  if (!fechaHoraLiberacion && responsableLiberacion) {
    errors.push(
      "Debe indicar la fecha de liberación cuando hay responsable de liberación.",
    );
  }

  const vivosFueraArena = validateNonNegativeInteger(
    formData.neonatosVivosFueraArena,
    "Neonatos vivos fuera de la arena",
    errors,
  );

  const muertosFueraArena = validateNonNegativeInteger(
    formData.neonatosMuertosFueraArena,
    "Neonatos muertos fuera de la arena",
    errors,
  );

  const vivosDentroArena = validateNonNegativeInteger(
    formData.neonatosVivosDentroArena,
    "Neonatos vivos dentro de la arena",
    errors,
  );

  const muertosDentroArena = validateNonNegativeInteger(
    formData.neonatosMuertosDentroArena,
    "Neonatos muertos dentro de la arena",
    errors,
  );

  const totalNeonatos =
    vivosFueraArena + muertosFueraArena + vivosDentroArena + muertosDentroArena;

  if (totalNeonatos <= 0) {
    errors.push("Debe registrar al menos un neonato vivo o muerto.");
  }

  const cantidadHuevos = Number(options.cantidadHuevos || 0);

  if (cantidadHuevos > 0 && totalNeonatos > cantidadHuevos) {
    errors.push(
      `El total de neonatos (${totalNeonatos}) no puede superar la cantidad de huevos del nido (${cantidadHuevos}).`,
    );
  }

  const observaciones = String(formData.observaciones || "").trim();

  if (observaciones.length > 1000) {
    errors.push("Las observaciones no pueden superar los 1000 caracteres.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    totalNeonatos,
  };
}
