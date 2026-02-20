import { Component, type OnInit, type OnDestroy } from "@angular/core"
import { CommonModule } from "@angular/common" // Necesario para *ngFor
import { FormsModule } from "@angular/forms" // Necesario para ngModel
import { WelcomeBannerComponent, WelcomeBannerConfig } from '../../../shared/welcome-banner/welcome-banner.component';
import { EstadiasService, type EstadiaData } from '../../../services/estadias.service';
import { ApiService } from '../../../services/api.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-estadias',
  standalone: true,
  imports: [CommonModule, FormsModule, WelcomeBannerComponent],
  templateUrl: './estadias.component.html',
  styleUrl: './estadias.component.css'
})
export class EstadiasComponent implements OnInit, OnDestroy {

  estadias: EstadiaData[] = []
  filteredEstadias: EstadiaData[] = [] // Nueva propiedad para estadías filtradas
  searchTerm = "" // Nueva propiedad para el término de búsqueda
  private estadiasSubscription: Subscription | undefined
  selectedEstadia: EstadiaData | null = null // Para el modal de detalles
  isModalOpen = false // Para controlar la visibilidad del modal
  
  // Nuevas propiedades para el menú de tres puntos
  openMenuIndex: number | null = null
  
  // Propiedades para el modal de edición
  isEditModalOpen = false
  editingEstadia: EstadiaData | null = null
  editForm: any = {} // Formulario de edición

  // Configuración del banner de bienvenida
  welcomeConfig: WelcomeBannerConfig = {
    title: 'Gestión de Estadías',
    subtitle: 'Administra todas las estadías registradas en el sistema',
    variant: 'admin'
  };

  constructor(
    private estadiasService: EstadiasService,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    // Cargar estadías desde la API en lugar de localStorage
    this.cargarEstadiasDesdeAPI();
  }

  cargarEstadiasDesdeAPI(): void {
    this.apiService.obtenerEstadiasAdmin().subscribe({
      next: (response: any) => {
        // Convertir la respuesta de la API al formato esperado
        this.estadias = this.convertirEstadiasAPI(response.estadias || []);
        this.filteredEstadias = this.estadias;
        console.log("Estadías cargadas desde API:", this.estadias);
      },
      error: (error: any) => {
        console.error("Error cargando estadías desde API:", error);
        // Fallback a localStorage si la API falla
        this.estadiasSubscription = this.estadiasService.estadias$.subscribe((data: EstadiaData[]) => {
          this.estadias = data;
          this.filteredEstadias = data;
          console.log("Fallback a localStorage:", this.estadias);
        });
      }
    });
  }

  convertirEstadiasAPI(estadiasAPI: any[]): EstadiaData[] {
    return estadiasAPI.map((estadia: any) => ({
      nombreEmpresa: estadia.empresa_nombre || 'Sin empresa',
      fecha: estadia.created_at || new Date().toISOString(),
      razonSocial: estadia.empresa_nombre || 'Sin razón social',
      domicilio: 'Por definir',
      telefonos: 'Por definir',
      cp: 'Por definir',
      municipio: 'Por definir',
      estado: estadia.estado || 'enviada',
      giroEmpresa: 'Educativo' as const,
      nombreProgramaEducativo: estadia.nombre_programa_educativo || 'Por definir',
      alias: estadia.alias || 'Por definir',
      area: estadia.area || 'Por definir',
      descripcionProblematica: estadia.descripcion_problematica || 'Por definir',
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
      nombreAsesorAcademico: `${estadia.asesor_nombre || ''} ${estadia.asesor_apellidos || ''}`.trim() || 'Por definir',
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
    }));
  }

  ngOnDestroy(): void {
    // Desuscribirse para evitar fugas de memoria
    if (this.estadiasSubscription) {
      this.estadiasSubscription.unsubscribe()
    }
  }

  // Nueva función para filtrar estadías
  onSearchChange(): void {
    if (!this.searchTerm.trim()) {
      this.filteredEstadias = this.estadias
      return
    }

    const searchLower = this.searchTerm.toLowerCase()
    this.filteredEstadias = this.estadias.filter(
      (estadia) =>
        estadia.nombreEmpresa.toLowerCase().includes(searchLower) ||
        estadia.nombreAlumno.toLowerCase().includes(searchLower) ||
        estadia.matricula.toLowerCase().includes(searchLower),
    )
  }

  getYear(dateString: string): string {
    if (!dateString) return ""
    const date = new Date(dateString)
    return date.getFullYear().toString()
  }

  viewDetails(estadia: EstadiaData): void {
    this.selectedEstadia = estadia
    this.isModalOpen = true
    // Cerrar cualquier menú abierto cuando se abra el modal
    this.openMenuIndex = null
    console.log("Ver detalles de:", estadia.nombreEmpresa)
  }

  closeModal(): void {
    this.isModalOpen = false
    this.selectedEstadia = null
    // Cerrar cualquier menú abierto cuando se cierre el modal
    this.openMenuIndex = null
  }

  // Nuevas funciones para el menú de tres puntos
  toggleMenu(index: number): void {
    if (this.openMenuIndex === index) {
      this.openMenuIndex = null
    } else {
      this.openMenuIndex = index
    }
  }

  editEstadia(estadia: EstadiaData): void {
    console.log("Editar estadía:", estadia.nombreEmpresa)
    // Implementar lógica de edición
    this.editingEstadia = { ...estadia } // Copia para no modificar el original
    this.editForm = { ...estadia } // Inicializar formulario con datos actuales
    this.isEditModalOpen = true
    this.openMenuIndex = null // Cerrar el menú
  }
  
  // Métodos para el modal de edición
  openEditModal(estadia: EstadiaData): void {
    this.editingEstadia = { ...estadia }
    this.editForm = { ...estadia }
    this.isEditModalOpen = true
    // Cerrar cualquier menú abierto cuando se abra el modal de edición
    this.openMenuIndex = null
  }
  
  closeEditModal(): void {
    this.isEditModalOpen = false
    this.editingEstadia = null
    this.editForm = {}
    // Cerrar cualquier menú abierto cuando se cierre el modal de edición
    this.openMenuIndex = null
  }
  
  saveEstadia(): void {
    if (this.editingEstadia && this.editForm) {
      // Aquí implementarías la lógica para guardar en la base de datos
      console.log("Guardando cambios:", this.editForm)
      
      // Por ahora, actualizamos localmente
      const index = this.estadias.findIndex(e => e.nombreEmpresa === this.editingEstadia?.nombreEmpresa)
      if (index !== -1) {
        this.estadias[index] = { ...this.editForm }
        this.filteredEstadias = [...this.estadias] // Refrescar vista filtrada
      }
      
      // Cerrar modal
      this.closeEditModal()
      
      // Aquí podrías mostrar un mensaje de éxito
      alert("Estadía actualizada correctamente")
    }
  }
  
  // Método para manejar cambios en el formulario
  onEditFormChange(field: string, value: any): void {
    if (this.editForm) {
      this.editForm[field] = value
    }
  }

  confirmDelete(index: number, estadia: EstadiaData): void {
    const nombre = estadia?.nombreEmpresa ?? "esta estadía"
    const ok = confirm(`¿Eliminar el registro de "${nombre}"? Esta acción no se puede deshacer.`)
    if (ok) {
      // Encontrar el índice real en el array original
      const realIndex = this.estadias.findIndex((e) => e === estadia)
      if (realIndex !== -1) {
        this.estadiasService.removeEstadiaByIndex(realIndex)
      }
    }
    this.openMenuIndex = null // Cerrar el menú
  }

  // Opcional: para *ngFor trackBy
  trackByIndex(i: number) {
    return i
  }
}
