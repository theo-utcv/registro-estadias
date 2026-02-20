import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, Inject } from '@angular/core';

// Define una interfaz para la estructura de tus datos de estadía
export interface EstadiaData {
  // ... (todas tus propiedades existentes) ...
  nombreEmpresa: string;
  fecha: string;
  razonSocial: string;
  domicilio: string;
  telefonos: string;
  cp: string;
  municipio: string;
  estado: string;
  giroEmpresa?: 'Comercial' | 'Industrial' | 'Servicios' | 'Educativo' | 'Otro';
  giroEmpresaOtro?: string;
  tamanoEmpresa?: '1-10' | '11-50' | '51-150' | 'Mas de 151';
  tipoEmpresa?: 'Publica' | 'Privada';
  nivel?: 'TSU' | 'ING';
  nombreProgramaEducativo: string;
  alias: string;
  area?: string;
  descripcionProblematica: string;
  tipoAlcance?: 'Transferencia tecnologica' | 'Innovacion de metodos y/o procesos' | 'Otro';
  tipoAlcanceOtro?: string;
  descripcionProducto?: string;
  lineaInvestigacion?: string;
  nombreAsesorIndustrial: string;
  cargoAsesorIndustrial: string;
  telefonoAsesorIndustrial: string;
  emailAsesorIndustrial: string;
  opcionEstadia?: 'Local' | 'Foranea';
  nombreFirmaTutor: string;
  nombreAlumno: string;
  matricula: string;
  emailAlumno: string;
  nss: string;
  numeroCelular: string;
  campus?: 'Cuitlahuac' | 'Maltrata';
  sistema?: 'Escolarizado' | 'Despresurizado';
  horarioTrabajoAlumno: string;
  fechaInicioEstadia: string;
  fechaTerminoEstadia: string;
  asesorAcademicoId?: number;
  nombreAsesorAcademico: string;
  areaAdscripcion: string;
  cargoAsesorAcademico?: 'PA' | 'PTC';
  telefonoAsesorAcademico: string;
  emailAsesorAcademico: string;
  fechaEvaluacionParcial: string;
  fechaEvaluacionFinal: string;
  formaSeguimientoAlumno?: 'Presencial' | 'A distancia';
  diasHorariosComunicacion: string;
  formaComunicacionAsesorIndustrial?: 'Presencial' | 'A distancia';
  diasHorariosComunicacionAsesorIndustrial: string;
  firmaAlumno: string;
  firmaAsesorIndustrial: string;
  firmaAsesorAcademico: string;
  firmaJefeProgramaEducativo: string;
  firmaJefeDepartamentoPracticasEstadias: string;
  observacionesGenerales?: string;
  inePadreTutor: File | null; // Para archivos, usamos File o null
  nssActivacion: File | null;
  otrosDocumentos: File | null;
}

// Nuevo tipo para las claves de los campos de archivo
export type FileUploadKeys = 'inePadreTutor' | 'nssActivacion' | 'otrosDocumentos';


@Injectable({
  providedIn: 'root'
})
export class EstadiasService {
  private _estadias = new BehaviorSubject<EstadiaData[]>([]);
  public readonly estadias$: Observable<EstadiaData[]> = this._estadias.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      const storedEstadias = localStorage.getItem('estadias');
      if (storedEstadias) {
        try {
          // NOTA: JSON.parse no puede reconstruir objetos File.
          // Si los archivos se suben a un servidor, aquí guardarías las URLs.
          // Para esta demostración, los campos File se inicializarán a null si se cargan desde localStorage.
          const parsedEstadias = JSON.parse(storedEstadias).map((estadia: any) => {
            // Asegúrate de que los campos de archivo sean null al cargar si no son URLs
            return {
              ...estadia,
              inePadreTutor: null,
              nssActivacion: null,
              otrosDocumentos: null
            };
          });
          this._estadias.next(parsedEstadias);
        } catch (error) {
          console.error('Error parsing stored estadias:', error);
        }
      }
    }
  }

  addEstadia(estadia: EstadiaData) {
    const currentEstadias = this._estadias.getValue();
    const updatedEstadias = [...currentEstadias, estadia];
    this._estadias.next(updatedEstadias);
    
    if (isPlatformBrowser(this.platformId)) {
      // NOTA: Los objetos File no se pueden serializar directamente a JSON.
      // Si necesitas persistencia de archivos, sube los archivos a un servidor
      // y guarda solo sus URLs en el objeto 'estadia' antes de guardarlo en localStorage.
      // Para esta demostración, los campos File se omitirán o se convertirán a null al guardar.
      const serializableEstadias = updatedEstadias.map((e: EstadiaData) => {
        const { inePadreTutor, nssActivacion, otrosDocumentos, ...rest } = e;
        return { ...rest, inePadreTutor: null, nssActivacion: null, otrosDocumentos: null };
      });
      localStorage.setItem('estadias', JSON.stringify(serializableEstadias));
    }
  }

  getEstadias(): EstadiaData[] {
    return this._estadias.getValue();
  }

  removeEstadiaByIndex(index: number) {
    const current = this._estadias.getValue();
    if (index < 0 || index >= current.length) return;

    const updated = current.slice(0, index).concat(current.slice(index + 1));
    this._estadias.next(updated);

    if (isPlatformBrowser(this.platformId)) {
      // Persistir (sin los File)
      const serializable = updated.map((e: EstadiaData) => {
        const { inePadreTutor, nssActivacion, otrosDocumentos, ...rest } = e;
        return { ...rest, inePadreTutor: null, nssActivacion: null, otrosDocumentos: null };
      });
      localStorage.setItem('estadias', JSON.stringify(serializable));
    }
  }
}
