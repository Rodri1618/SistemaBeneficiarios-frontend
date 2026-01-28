import { DocumentoIdentidad } from '../types';

export const validarNumeroDocumento = (
  valor: string,
  documento: DocumentoIdentidad | null
): { valido: boolean; mensaje: string } => {
  if (!documento) {
    return { valido: false, mensaje: 'Debe seleccionar un tipo de documento' };
  }

  if (!valor) {
    return { valido: false, mensaje: 'El número de documento es requerido' };
  }

  // Validar longitud
  if (valor.length !== documento.longitud) {
    return {
      valido: false,
      mensaje: `El documento debe tener exactamente ${documento.longitud} caracteres`,
    };
  }

  // Validar solo números si corresponde
  if (documento.soloNumeros) {
    const soloNumeros = /^\d+$/;
    if (!soloNumeros.test(valor)) {
      return {
        valido: false,
        mensaje: 'El documento solo debe contener números',
      };
    }
  }

  return { valido: true, mensaje: '' };
};

export const formatearFecha = (fecha: string): string => {
  const date = new Date(fecha);
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const calcularEdad = (fechaNacimiento: string): number => {
  const hoy = new Date();
  const nacimiento = new Date(fechaNacimiento);
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const mes = hoy.getMonth() - nacimiento.getMonth();
  
  if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad--;
  }
  
  return edad;
};
