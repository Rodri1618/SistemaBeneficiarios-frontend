import axios from "axios";
import {
  Beneficiario,
  CrearBeneficiarioDto,
  ActualizarBeneficiarioDto,
  DocumentoIdentidad,
} from "../types";

const API_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Servicios de Documentos de Identidad
export const documentoIdentidadService = {
  getAll: async (): Promise<DocumentoIdentidad[]> => {
    const response = await api.get("/documentosidentidad");
    return response.data;
  },

  getById: async (id: number): Promise<DocumentoIdentidad> => {
    const response = await api.get(`/documentosidentidad/${id}`);
    return response.data;
  },
};

// Servicios de Beneficiarios
export const beneficiarioService = {
  getAll: async (
    soloActivos: boolean | null = true,
  ): Promise<Beneficiario[]> => {
    const params = soloActivos !== null ? `?soloActivos=${soloActivos}` : "";
    const response = await api.get(`/beneficiarios${params}`);
    return response.data;
  },

  getActivos: async (): Promise<Beneficiario[]> => {
    const response = await api.get("/beneficiarios/activos");
    return response.data;
  },

  getInactivos: async (): Promise<Beneficiario[]> => {
    const response = await api.get("/beneficiarios/inactivos");
    return response.data;
  },

  getById: async (id: number): Promise<Beneficiario> => {
    const response = await api.get(`/beneficiarios/${id}`);
    return response.data;
  },

  create: async (beneficiario: CrearBeneficiarioDto): Promise<Beneficiario> => {
    const response = await api.post("/beneficiarios", beneficiario);
    return response.data;
  },

  update: async (
    id: number,
    beneficiario: ActualizarBeneficiarioDto,
  ): Promise<Beneficiario> => {
    const response = await api.put(`/beneficiarios/${id}`, beneficiario);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/beneficiarios/${id}`);
  },

  restore: async (id: number): Promise<void> => {
    await api.patch(`/beneficiarios/${id}/restaurar`);
  },
};
