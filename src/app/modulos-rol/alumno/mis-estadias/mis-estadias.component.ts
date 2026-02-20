import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common'; // Necesario para *ngFor
import { EstadiasService, EstadiaData } from '../../../services/estadias.service';
import { Subscription } from 'rxjs';
import { WelcomeBannerComponent, WelcomeBannerConfig } from '../../../shared/welcome-banner/welcome-banner.component';
import { AuthService } from '../../../services/auth.service';


@Component({
  selector: 'app-mis-estadias',
  templateUrl: './mis-estadias.component.html',
  styleUrls: ['./mis-estadias.component.css'],
  standalone: true,
  imports: [CommonModule, WelcomeBannerComponent] // Asegúrate de importar CommonModule
})
export class MisEstadiasComponent implements OnInit, OnDestroy {
  estadias: EstadiaData[] = [];
  private estadiasSubscription: Subscription | undefined;
  selectedEstadia: EstadiaData | null = null; // Para el modal de detalles
  isModalOpen: boolean = false; // Para controlar la visibilidad del modal
  openMenuIndex: number | null = null; // Para controlar el menú de tres puntos

  // Configuración del banner de bienvenida
  welcomeConfig: WelcomeBannerConfig = {
    title: 'Mis Estadías',
    subtitle: 'Gestiona tus estadías registradas',
    variant: 'alumno'
  };

  userName: string = '';

  constructor(
    private estadiasService: EstadiasService,
    private authService: AuthService
  ) {}

ngOnInit(): void {
  // Cargar nombre del usuario
  const usuario = this.authService.getUsuarioActual();
  if (usuario) {
    this.userName = `${usuario.nombre} ${usuario.apellidos}`;
  }

  // Cargar estadías desde la API
  this.cargarEstadiasDelAlumno();
}

cargarEstadiasDelAlumno(): void {
  const usuario = this.authService.getUsuarioActual();
  if (usuario) {
    try {
      // Cargar estadías desde localStorage
      const estadiasGuardadas = localStorage.getItem('estadias');
      if (estadiasGuardadas) {
        const todasLasEstadias = JSON.parse(estadiasGuardadas);
        // Filtrar solo las estadías del usuario actual
        this.estadias = todasLasEstadias.filter((estadia: any) => 
          estadia.alumno_id === usuario.id
        );
        console.log('Estadías cargadas desde localStorage:', this.estadias);
      } else {
        this.estadias = [];
        console.log('No hay estadías guardadas en localStorage');
      }
    } catch (error) {
      console.error('Error cargando estadías desde localStorage:', error);
      this.estadias = [];
    }
  }
}

convertirEstadiasAPI(estadiasAPI: any[]): EstadiaData[] {
  console.log('Convirtiendo estadías de API:', estadiasAPI);
  
  return estadiasAPI.map((estadia: any) => {
    console.log('Procesando estadía:', estadia);
    
    const estadiaConvertida = {
      nombreEmpresa: estadia.empresa_nombre || 'Sin empresa asignada',
      fecha: estadia.created_at || new Date().toISOString(),
      razonSocial: estadia.empresa_nombre || 'Sin razón social',
      domicilio: 'Por definir',
      telefonos: 'Por definir',
      cp: 'Por definir',
      municipio: 'Por definir',
      estado: estadia.estado || 'enviada',
      giroEmpresa: 'Educativo' as const,
      nombreProgramaEducativo: estadia.nombre_programa_educativo || 'TSU Tecnologías de la Información',
      alias: estadia.alias || 'TIC',
      area: estadia.area || 'Desarrollo de Software',
      descripcionProblematica: estadia.descripcion_problematica || 'Desarrollo de sistema web',
      tipoAlcance: 'Transferencia tecnologica' as const,
      nombreAsesorIndustrial: estadia.nombre_asesor_industrial || 'Por definir',
      cargoAsesorIndustrial: estadia.cargo_asesor_industrial || 'Por definir',
      telefonoAsesorIndustrial: estadia.telefono_asesor_industrial || 'Por definir',
      emailAsesorIndustrial: estadia.email_asesor_industrial || 'Por definir',
      opcionEstadia: 'Local' as const,
      nombreFirmaTutor: estadia.nombre_firma_tutor || 'Por definir',
      nombreAlumno: `${estadia.alumno_nombre || ''} ${estadia.alumno_apellidos || ''}`.trim() || 'Alumno',
      matricula: estadia.alumno_matricula || 'Por definir',
      emailAlumno: 'Por definir',
      nss: 'Por definir',
      numeroCelular: 'Por definir',
      horarioTrabajoAlumno: estadia.horario_trabajo_alumno || 'Por definir',
      fechaInicioEstadia: estadia.fecha_inicio_estadia || 'Por definir',
      fechaTerminoEstadia: estadia.fecha_termino_estadia || 'Por definir',
      asesorAcademicoId: estadia.asesor_academico_id,
      nombreAsesorAcademico: estadia.nombre_asesor_academico || 'Por definir',
      areaAdscripcion: 'Por definir',
      cargoAsesorAcademico: 'PA' as const,
      telefonoAsesorAcademico: 'Por definir',
      emailAsesorAcademico: 'Por definir',
      fechaEvaluacionParcial: estadia.fecha_evaluacion_parcial || 'Por definir',
      fechaEvaluacionFinal: estadia.fecha_evaluacion_final || 'Por definir',
      formaSeguimientoAlumno: 'Presencial' as const,
      diasHorariosComunicacion: estadia.dias_horarios_comunicacion || 'Por definir',
      formaComunicacionAsesorIndustrial: 'Presencial' as const,
      diasHorariosComunicacionAsesorIndustrial: estadia.dias_horarios_comunicacion_asesor_industrial || 'Por definir',
      firmaAlumno: 'Por definir',
      firmaAsesorIndustrial: 'Por definir',
      firmaAsesorAcademico: 'Por definir',
      firmaJefeProgramaEducativo: 'Por definir',
      firmaJefeDepartamentoPracticasEstadias: 'Por definir',
      observacionesGenerales: estadia.observaciones_generales || 'Sin observaciones',
      inePadreTutor: null,
      nssActivacion: null,
      otrosDocumentos: null
    };
    
    console.log('Estadía convertida:', estadiaConvertida);
    return estadiaConvertida;
  });
}

ngOnDestroy(): void {
  // Desuscribirse para evitar fugas de memoria
  if (this.estadiasSubscription) {
    this.estadiasSubscription.unsubscribe();
  }
}

getYear(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.getFullYear().toString();
}

viewDetails(estadia: EstadiaData): void {
  this.selectedEstadia = estadia;
  this.isModalOpen = true;
  console.log('Ver detalles de:', estadia.nombreEmpresa);
  // Aquí es donde abrirías el modal con los detalles completos
}

closeModal(): void {
  this.isModalOpen = false;
  this.selectedEstadia = null;
  this.openMenuIndex = null; // Cerrar menú cuando se cierra el modal
}

confirmDelete(index: number, estadia: EstadiaData): void {
  const nombre = estadia?.nombreEmpresa ?? 'esta estadía';
  const ok = confirm(`¿Eliminar el registro de "${nombre}"? Esta acción no se puede deshacer.`);
  if (ok) {
    this.estadiasService.removeEstadiaByIndex(index);
  }
}

// Opcional: para *ngFor trackBy
trackByIndex(i: number) {
  return i;
}

// Métodos para el menú de tres puntos
toggleMenu(index: number): void {
  this.openMenuIndex = this.openMenuIndex === index ? null : index;
}

editEstadia(estadia: EstadiaData): void {
  // Implementar lógica de edición
  console.log('Editar estadía:', estadia);
  this.openMenuIndex = null;
}

// Métodos para el estado de la estadía
getStatusClass(estado: string): string {
  if (!estado) return 'status-enviada';
  
  switch (estado.toLowerCase()) {
    case 'enviada':
      return 'status-enviada';
    case 'en_revision':
      return 'status-en-revision';
    case 'aprobada_asesor':
      return 'status-aprobada';
    case 'rechazada':
      return 'status-rechazada';
    case 'finalizada':
      return 'status-finalizada';
    default:
      return 'status-enviada';
  }
}

getStatusText(estado: string): string {
  if (!estado) return 'Enviada';
  
  switch (estado.toLowerCase()) {
    case 'enviada':
      return 'Enviada';
    case 'en_revision':
      return 'En Revisión';
    case 'aprobada_asesor':
      return 'Aprobada';
    case 'rechazada':
      return 'Rechazada';
    case 'finalizada':
      return 'Finalizada';
    default:
      return 'Enviada';
  }
}
}
