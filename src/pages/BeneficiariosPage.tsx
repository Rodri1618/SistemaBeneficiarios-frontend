import React, { useState, useEffect } from 'react';
import { Beneficiario, CrearBeneficiarioDto, ActualizarBeneficiarioDto } from '../types';
import { beneficiarioService } from '../services/api';
import BeneficiarioForm from '../components/BeneficiarioForm';
import BeneficiarioTable from '../components/BeneficiarioTable';

const BeneficiariosPage: React.FC = () => {
  const [busqueda, setBusqueda] = useState('');
  const [beneficiarios, setBeneficiarios] = useState<Beneficiario[]>([]);
  const [beneficiarioSeleccionado, setBeneficiarioSeleccionado] = useState<Beneficiario | null>(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingTabla, setLoadingTabla] = useState(true);
  const [mensaje, setMensaje] = useState<{ tipo: 'success' | 'error'; texto: string } | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<'todos' | 'activos' | 'inactivos'>('activos');

  useEffect(() => {
    cargarBeneficiarios();
  }, [filtroEstado]);

  const beneficiariosFiltrados = beneficiarios.filter(b =>
    b.nombres.toLowerCase().includes(busqueda.toLowerCase())
  );

  const cargarBeneficiarios = async () => {
    try {
      setLoadingTabla(true);
      let data: Beneficiario[];

      switch (filtroEstado) {
        case 'activos':
          data = await beneficiarioService.getActivos();
          break;
        case 'inactivos':
          data = await beneficiarioService.getInactivos();
          break;
        case 'todos':
          data = await beneficiarioService.getAll(null);
          break;
        default:
          data = await beneficiarioService.getActivos();
      }

      setBeneficiarios(data);
    } catch (error) {
      mostrarMensaje('error', 'Error al cargar los beneficiarios');
    } finally {
      setLoadingTabla(false);
    }
  };

  const mostrarMensaje = (tipo: 'success' | 'error', texto: string) => {
    setMensaje({ tipo, texto });
    setTimeout(() => setMensaje(null), 5000);
  };

  const handleCrear = async (data: CrearBeneficiarioDto) => {
    try {
      setLoading(true);
      await beneficiarioService.create(data);
      mostrarMensaje('success', 'Beneficiario creado exitosamente');
      setMostrarFormulario(false);
      cargarBeneficiarios();
    } catch {
      mostrarMensaje('error', 'Error al crear el beneficiario');
    } finally {
      setLoading(false);
    }
  };

  const handleActualizar = async (data: ActualizarBeneficiarioDto) => {
    if (!beneficiarioSeleccionado) return;

    try {
      setLoading(true);
      await beneficiarioService.update(beneficiarioSeleccionado.id, data);
      mostrarMensaje('success', 'Beneficiario actualizado exitosamente');
      setMostrarFormulario(false);
      setBeneficiarioSeleccionado(null);
      cargarBeneficiarios();
    } catch {
      mostrarMensaje('error', 'Error al actualizar el beneficiario');
    } finally {
      setLoading(false);
    }
  };

  const handleEditar = (beneficiario: Beneficiario) => {
    setBeneficiarioSeleccionado(beneficiario);
    setMostrarFormulario(true);
  };

  const handleEliminar = async (id: number) => {
    await beneficiarioService.delete(id);
    mostrarMensaje('success', 'Beneficiario eliminado exitosamente');
    cargarBeneficiarios();
  };

  const handleRestaurar = async (id: number) => {
    await beneficiarioService.restore(id);
    mostrarMensaje('success', 'Beneficiario restaurado exitosamente');
    cargarBeneficiarios();
  };

  const handleCancelar = () => {
    setMostrarFormulario(false);
    setBeneficiarioSeleccionado(null);
  };

  const handleNuevo = () => {
    setBeneficiarioSeleccionado(null);
    setMostrarFormulario(true);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">

          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Sistema de Gestión de Beneficiarios
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                Gestione los beneficiarios de programas sociales multi-país
              </p>
            </div>

            {!mostrarFormulario && (
              <button
                onClick={handleNuevo}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
              >
                + Nuevo Beneficiario
              </button>
            )}
          </div>

          {mensaje && (
            <div className={`mb-4 p-4 rounded-lg ${mensaje.tipo === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
              {mensaje.texto}
            </div>
          )}

          {mostrarFormulario && (
            <div className="bg-white shadow rounded-lg p-6 mb-6">
              <BeneficiarioForm
                beneficiario={beneficiarioSeleccionado}
                onSubmit={beneficiarioSeleccionado ? handleActualizar : handleCrear}
                onCancel={handleCancelar}
                loading={loading}
              />
            </div>
          )}

          {!mostrarFormulario && (
            <div className="bg-white shadow rounded-lg p-6">

              {/* BUSCADOR + FILTROS */}
              <div className="mb-6 flex justify-between items-center">
                <input
                  type="text"
                  placeholder="Buscar por nombre..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="px-4 py-2 border rounded-lg"
                />

                <div className="flex gap-2">
                  <button
                    onClick={() => setFiltroEstado('activos')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${filtroEstado === 'activos'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                  >
                    Activos
                  </button>

                  <button
                    onClick={() => setFiltroEstado('inactivos')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${filtroEstado === 'inactivos'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                  >
                    Inactivos
                  </button>

                  <button
                    onClick={() => setFiltroEstado('todos')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${filtroEstado === 'todos'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                  >
                    Todos
                  </button>
                </div>
              </div>

              {/* TABLA */}
              <BeneficiarioTable
                beneficiarios={beneficiariosFiltrados}
                onEdit={handleEditar}
                onDelete={handleEliminar}
                onRestore={handleRestaurar}
                loading={loadingTabla}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BeneficiariosPage;
