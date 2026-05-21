import { useEffect, useMemo, useState } from "react";

import { obtenerCorrales } from "../../../../services/corrales.service";
import { obtenerNidosPorCorral } from "../../../../services/nidos.service";
import { crearRegistroTemperatura } from "../../../../services/temperaturas.service";
import { buildTemperaturaPayload } from "../../../../utils/temperaturas.helpers";

import {
  getPromedioMediciones,
  getEstadoPorPromedio,
} from "../temperatura.config";

const initialFormData = {
  idCorral: "",
  idSector: "",
  fechaHoraMedicion: "",
  observaciones: "",
};

const createInitialMedicion = () => ({
  id: crypto.randomUUID(),
  profundidad: "",
  temperatura: "",
  orden: "Primera medición",
});

export function useTemperaturaRegistro() {
  const [corrales, setCorrales] = useState([]);
  const [nidosCorral, setNidosCorral] = useState([]);
  const [formData, setFormData] = useState(initialFormData);
  const [mediciones, setMediciones] = useState([createInitialMedicion()]);

  useEffect(() => {
    const loadCorrales = async () => {
      try {
        const data = await obtenerCorrales();
        setCorrales(data);
      } catch (error) {
        console.error("Error al cargar corrales:", error);
      }
    };

    loadCorrales();
  }, []);

  useEffect(() => {
    const loadNidosCorral = async () => {
      if (!formData.idCorral) {
        setNidosCorral([]);
        return;
      }

      try {
        const data = await obtenerNidosPorCorral(formData.idCorral);
        setNidosCorral(data);
      } catch (error) {
        console.error("Error al cargar sectores:", error);
      }
    };

    loadNidosCorral();
  }, [formData.idCorral]);

  const sectoresFiltrados = useMemo(() => {
    return nidosCorral.map((nido) => nido.sector_corral).filter(Boolean);
  }, [nidosCorral]);

  const promedio = useMemo(() => {
    const medicionesValidas = mediciones.filter(
      (item) =>
        item.temperatura !== "" && !Number.isNaN(Number(item.temperatura)),
    );

    return getPromedioMediciones(medicionesValidas);
  }, [mediciones]);

  const estadoPromedio = getEstadoPorPromedio(promedio);

  const handleChangeForm = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "idCorral" ? { idSector: "" } : {}),
    }));
  };

  const handleAddMedicion = () => {
    setMediciones((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        profundidad: "",
        temperatura: "",
        orden: "Control adicional",
      },
    ]);
  };

  const handleChangeMedicion = (id, field, value) => {
    setMediciones((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
  };

  const handleRemoveMedicion = (id) => {
    if (mediciones.length === 1) return;

    setMediciones((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearForm = () => {
    setFormData(initialFormData);
    setMediciones([createInitialMedicion()]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const payload = buildTemperaturaPayload({
        formData,
        mediciones,
      });

      await crearRegistroTemperatura(payload);

      handleClearForm();
    } catch (error) {
      console.error(
        "Error al registrar temperatura:",
        error.response?.data || error,
      );
    }
  };

  return {
    corrales,
    sectoresFiltrados,
    formData,
    mediciones,
    promedio,
    estadoPromedio,
    handleChangeForm,
    handleAddMedicion,
    handleChangeMedicion,
    handleRemoveMedicion,
    handleClearForm,
    handleSubmit,
  };
}