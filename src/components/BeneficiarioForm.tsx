import React, { useState, useEffect } from 'react';
import { DocumentoIdentidad, CrearBeneficiarioDto, ActualizarBeneficiarioDto, Beneficiario } from '../types';
import { documentoIdentidadService } from '../services/api';
import { validarNumeroDocumento } from '../utils/validaciones';

interface BeneficiarioFormProps {
  beneficiario?: Beneficiario | null;
  onSubmit: (data: CrearBeneficiarioDto | ActualizarBeneficiarioDto) => void;
  onCancel: () => void;
  loading: boolean;
}

const BeneficiarioForm: React.FC<BeneficiarioFormProps> = ({
  beneficiario,
  onSubmit,
  onCancel,
  loading,
}) => {
  const [documentos, setDocumentos] = useState<DocumentoIdentidad[]>([]);
  const [documentoSeleccionado, setDocumentoSeleccionado] = useState<DocumentoIdentidad | null>(null);
  const [formData, setFormData] = useState({
    nombres: '',
    apellidos: '',
    documentoIdentidadId: 0,
    numeroDocumento: '',
    fechaNacimiento: '',
    sexo: 'M' as 'M' | 'F',
  });
  const [errores, setErrores] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    cargarDocumentos();
  }, []);

  useEffect(() => {
    if (beneficiario) {
      setFormData({
        nombres: beneficiario.nombres,
        apellidos: beneficiario.apellidos,
        documentoIdentidadId: beneficiario.documentoIdentidadId,
        numeroDocumento: beneficiario.numeroDocumento,
        fechaNacimiento: beneficiario.fechaNacimiento.split('T')[0],
        sexo: beneficiario.sexo,
      });
    }
  }, [beneficiario]);

  useEffect(() => {
    if (formData.documentoIdentidadId > 0) {
      const doc = documentos.find((d) => d.id === formData.documentoIdentidadId);
      setDocumentoSeleccionado(doc || null);
    }
  }, [formData.documentoIdentidadId, documentos]);

  const cargarDocumentos = async () => {
    try {
      const data = await documentoIdentidadService.getAll();
      setDocumentos(data);
    } catch (error) {
      console.error('Error al cargar documentos:', error);
    }
  };

  const validarFormulario = (): boolean => {
    const nuevosErrores: { [key: string]: string } = {};

    if (!formData.nombres.trim()) {
      nuevosErrores.nombres = 'Los nombres son requeridos';
    }

    if (!formData.apellidos.trim()) {
      nuevosErrores.apellidos = 'Los apellidos son requeridos';
    }

    if (formData.documentoIdentidadId === 0) {
      nuevosErrores.documentoIdentidadId = 'Debe seleccionar un tipo de documento';
    }

    const validacionDocumento = validarNumeroDocumento(
      formData.numeroDocumento,
      documentoSeleccionado
    );
    if (!validacionDocumento.valido) {
      nuevosErrores.numeroDocumento = validacionDocumento.mensaje;
    }

    if (!formData.fechaNacimiento) {
      nuevosErrores.fechaNacimiento = 'La fecha de nacimiento es requerida';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'documentoIdentidadId' ? parseInt(value) : value,
    }));

    // Limpiar error del campo modificado
    if (errores[name]) {
      setErrores((prev) => {
        const nuevosErrores = { ...prev };
        delete nuevosErrores[name];
        return nuevosErrores;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validarFormulario()) {
      onSubmit(formData);
    }
  };

  const getMensajeFormato = (): string => {
    if (!documentoSeleccionado) return '';
    
    const partes = [];
    partes.push(`${documentoSeleccionado.longitud} caracteres`);
    if (documentoSeleccionado.soloNumeros) {
      partes.push('solo números');
    }
    return `Formato: ${partes.join(', ')}`;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="nombres" className="block text-sm font-medium text-gray-700 mb-2">
            Nombres *
          </label>
          <input
            type="text"
            id="nombres"
            name="nombres"
            value={formData.nombres}
            onChange={handleChange}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errores.nombres ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Ingrese los nombres"
          />
          {errores.nombres && (
            <p className="mt-1 text-sm text-red-600">{errores.nombres}</p>
          )}
        </div>

        <div>
          <label htmlFor="apellidos" className="block text-sm font-medium text-gray-700 mb-2">
            Apellidos *
          </label>
          <input
            type="text"
            id="apellidos"
            name="apellidos"
            value={formData.apellidos}
            onChange={handleChange}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errores.apellidos ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Ingrese los apellidos"
          />
          {errores.apellidos && (
            <p className="mt-1 text-sm text-red-600">{errores.apellidos}</p>
          )}
        </div>

        <div>
          <label htmlFor="documentoIdentidadId" className="block text-sm font-medium text-gray-700 mb-2">
            Tipo de Documento *
          </label>
          <select
            id="documentoIdentidadId"
            name="documentoIdentidadId"
            value={formData.documentoIdentidadId}
            onChange={handleChange}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errores.documentoIdentidadId ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value={0}>Seleccione un documento</option>
            {documentos.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.nombre} ({doc.abreviatura}) - {doc.pais}
              </option>
            ))}
          </select>
          {errores.documentoIdentidadId && (
            <p className="mt-1 text-sm text-red-600">{errores.documentoIdentidadId}</p>
          )}
        </div>

        <div>
          <label htmlFor="numeroDocumento" className="block text-sm font-medium text-gray-700 mb-2">
            Número de Documento *
          </label>
          <input
            type="text"
            id="numeroDocumento"
            name="numeroDocumento"
            value={formData.numeroDocumento}
            onChange={handleChange}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errores.numeroDocumento ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Ingrese el número de documento"
            maxLength={20}
          />
          {documentoSeleccionado && (
            <p className="mt-1 text-xs text-gray-500">{getMensajeFormato()}</p>
          )}
          {errores.numeroDocumento && (
            <p className="mt-1 text-sm text-red-600">{errores.numeroDocumento}</p>
          )}
        </div>

        <div>
          <label htmlFor="fechaNacimiento" className="block text-sm font-medium text-gray-700 mb-2">
            Fecha de Nacimiento *
          </label>
          <input
            type="date"
            id="fechaNacimiento"
            name="fechaNacimiento"
            value={formData.fechaNacimiento}
            onChange={handleChange}
            max={new Date().toISOString().split('T')[0]}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errores.fechaNacimiento ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errores.fechaNacimiento && (
            <p className="mt-1 text-sm text-red-600">{errores.fechaNacimiento}</p>
          )}
        </div>

        <div>
          <label htmlFor="sexo" className="block text-sm font-medium text-gray-700 mb-2">
            Sexo *
          </label>
          <select
            id="sexo"
            name="sexo"
            value={formData.sexo}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="M">Masculino</option>
            <option value="F">Femenino</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end space-x-4 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          disabled={loading}
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-300"
          disabled={loading}
        >
          {loading ? 'Guardando...' : beneficiario ? 'Actualizar' : 'Crear'}
        </button>
      </div>
    </form>
  );
};

export default BeneficiarioForm;
