export interface DocumentoIdentidad {
  id: number;
  nombre: string;
  abreviatura: string;
  pais: string;
  longitud: number;
  soloNumeros: boolean;
  activo: boolean;
}

export interface Beneficiario {
  id: number;
  nombres: string;
  apellidos: string;
  documentoIdentidadId: number;
  tipoDocumento?: string;
  abreviaturaDocumento?: string;
  pais?: string;
  numeroDocumento: string;
  fechaNacimiento: string;
  sexo: 'M' | 'F';
  activo: boolean;
  fechaCreacion: string;
  fechaModificacion?: string;
}

export interface CrearBeneficiarioDto {
  nombres: string;
  apellidos: string;
  documentoIdentidadId: number;
  numeroDocumento: string;
  fechaNacimiento: string;
  sexo: 'M' | 'F';
}

export interface ActualizarBeneficiarioDto {
  nombres: string;
  apellidos: string;
  documentoIdentidadId: number;
  numeroDocumento: string;
  fechaNacimiento: string;
  sexo: 'M' | 'F';
}
