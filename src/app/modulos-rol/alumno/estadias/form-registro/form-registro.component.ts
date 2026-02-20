import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { EstadiasService, EstadiaData, FileUploadKeys } from '../../../../services/estadias.service';
import { WelcomeBannerComponent, WelcomeBannerConfig } from '../../../../shared/welcome-banner/welcome-banner.component';
import { AuthService } from '../../../../services/auth.service';


@Component({
  selector: 'app-form-registro',
  templateUrl: './form-registro.component.html',
  styleUrls: ['./form-registro.component.css'],
  standalone: true,
  imports: [FormsModule, CommonModule, WelcomeBannerComponent]
})
export class FormRegistroComponent implements OnInit {
  // Configuración del banner de bienvenida
  welcomeConfig: WelcomeBannerConfig = {
    title: 'Registro de Estadías',
    subtitle: 'Completa el formulario para registrar tu estadía',
    variant: 'alumno'
  };

  userName: string = '';
  asesores: any[] = [];
  asesorSeleccionado: any = null;
  carreras: any[] = [];

  constructor(
    private estadiasService: EstadiasService,
    private router: Router,
    private authService: AuthService
  ) {
    // Cargar nombre del usuario
    const usuario = this.authService.getUsuarioActual();
    if (usuario) {
      this.userName = `${usuario.nombre} ${usuario.apellidos}`;
    }
  }

  ngOnInit() {
    this.cargarAsesores();
    this.cargarCarreras();
  }
  formData: EstadiaData = {
    // Apartado 1: Datos Generales de la Empresa
    nombreEmpresa: '',
    fecha: '',
    razonSocial: '',
    domicilio: '',
    telefonos: '',
    cp: '',
    municipio: '',
    estado: '',
    giroEmpresa: undefined, // Usar undefined para select/radio que no tienen valor inicial
    giroEmpresaOtro: '',
    tamanoEmpresa: undefined,
    tipoEmpresa: undefined,

    // Apartado 2: Descripción del Proyecto de Estadía Solicitado
    nivel: undefined,
    nombreProgramaEducativo: '',
    alias: '',
    area: '',
    descripcionProblematica: '',

    // Apartado 3: Alcance del Proyecto de Estadía (opcional)
    tipoAlcance: undefined,
    tipoAlcanceOtro: '',
    descripcionProducto: '',
    lineaInvestigacion: '',

    // Apartado 4: Datos del Asesor Industrial
    nombreAsesorIndustrial: '',
    cargoAsesorIndustrial: '',
    telefonoAsesorIndustrial: '',
    emailAsesorIndustrial: '',

    // Apartado 5: Compromisos del Alumno
    opcionEstadia: undefined,
    nombreFirmaTutor: '',
    nombreAlumno: '',
    matricula: '',
    emailAlumno: '',
    nss: '',
    numeroCelular: '',
    campus: undefined,
    sistema: undefined,
    horarioTrabajoAlumno: '',
    fechaInicioEstadia: '',
    fechaTerminoEstadia: '',

    // Apartado 6: Datos del Asesor Académico
    asesorAcademicoId: undefined,
    nombreAsesorAcademico: '',
    areaAdscripcion: '',
    cargoAsesorAcademico: undefined,
    telefonoAsesorAcademico: '',
    emailAsesorAcademico: '',
    fechaEvaluacionParcial: '',
    fechaEvaluacionFinal: '',
    formaSeguimientoAlumno: undefined,
    diasHorariosComunicacion: '',
    formaComunicacionAsesorIndustrial: undefined,
    diasHorariosComunicacionAsesorIndustrial: '',

    // Apartado 7: Firma de las partes involucradas
    firmaAlumno: '',
    firmaAsesorIndustrial: '',
    firmaAsesorAcademico: '',
    firmaJefeProgramaEducativo: '',
    firmaJefeDepartamentoPracticasEstadias: '',

    // Apartado 8: Observaciones (opcional)
    observacionesGenerales: '',

    // Apartado 9: Subir Documentos
    inePadreTutor: null, // Inicializar como null para archivos
    nssActivacion: null,
    otrosDocumentos: null,
  };

  accordionExpanded: { [key: string]: boolean } = {
    'item-1': false,
    'item-2': false,
    'item-3': false,
    'item-4': false,
    'item-5': false,
    'item-6': false,
    'item-7': false,
    'item-8': false,
    'item-9': false,
  };



  toggleAccordion(item: string) {
    this.accordionExpanded[item] = !this.accordionExpanded[item];
  }

  onFileSelected(event: Event, fieldName: FileUploadKeys) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.formData[fieldName] = input.files[0];
    } else {
      this.formData[fieldName] = null;
    }
  }

  onSubmit(form: NgForm) {
    // Validación manual para campos de archivo requeridos
    if (this.formData.opcionEstadia === 'Foranea' && !this.formData.inePadreTutor) {
      alert('El INE del padre o tutor es requerido para estadías foráneas.');
      return;
    }
    if (!this.formData.nssActivacion) {
      alert('La activación del NSS es requerida.');
      return;
    }

    if (form.valid) {
      console.log('Formulario enviado:', this.formData);

      // Obtener el usuario actual para el ID del alumno
      const usuario = this.authService.getUsuarioActual();
      if (!usuario || !usuario.id) {
        alert('Error: No se pudo identificar al usuario. Por favor, inicia sesión nuevamente.');
        return;
      }

      // Preparar los datos para enviar a la API
      const dataToSend = {
        ...this.formData,
        alumno_id: usuario.id,
        // Asegurar que el asesor académico esté seleccionado
        asesorAcademicoId: this.formData.asesorAcademicoId,
        // Mapear campos con nombres que espera el backend
        nombre_programa_educativo: this.formData.nombreProgramaEducativo,
        descripcion_problematica: this.formData.descripcionProblematica,
        nombre_asesor_industrial: this.formData.nombreAsesorIndustrial,
        fecha_inicio_estadia: this.formData.fechaInicioEstadia,
        fecha_termino_estadia: this.formData.fechaTerminoEstadia
      };

      console.log('Enviando estadía a la API:', dataToSend);

      // Usar localStorage para crear la estadía
      try {
        // Generar ID único para la estadía
        const estadiaId = Date.now().toString();
        
        // Crear objeto completo de estadía
        const estadiaCompleta = {
          id: estadiaId,
          ...dataToSend,
          estado: 'enviada',
          created_at: new Date().toISOString(),
          empresa: {
            nombre: dataToSend.nombreEmpresa,
            razon_social: dataToSend.razonSocial,
            domicilio: dataToSend.domicilio,
            cp: dataToSend.cp,
            municipio: dataToSend.municipio,
            estado: dataToSend.estado,
            telefonos: dataToSend.telefonos,
            giro_empresa: dataToSend.giroEmpresa,
            giro_empresa_otro: dataToSend.giroEmpresaOtro,
            tamano_empresa: dataToSend.tamanoEmpresa,
            tipo_empresa: dataToSend.tipoEmpresa
          }
        };

        // Guardar en localStorage usando EstadiasService
        this.estadiasService.addEstadia(estadiaCompleta);
        
        console.log('Estadía registrada exitosamente en localStorage:', estadiaCompleta);
        alert('¡Estadía registrada exitosamente! Será revisada por tu asesor académico.');
        
        // Navegar a "Mis Estadías"
        this.router.navigate(['/alumno/mis-estadias']);
      } catch (error) {
        console.error('❌ Error registrando estadía en localStorage:', error);
        alert('Error al registrar la estadía. Por favor, intenta nuevamente.');
      }
    } else {
      console.log('Formulario inválido. Por favor, revisa los campos.');
      alert('Por favor, completa todos los campos requeridos.');
      Object.keys(form.controls).forEach(key => {
        form.controls[key].markAsTouched();
      });
    }
  }

  cargarAsesores() {
    const usuario = this.authService.getUsuarioActual();
    if (usuario && usuario.carrera) {
      // Cargar asesores desde localStorage
      try {
        // Obtener asesores del localStorage
        const asesoresGuardados = localStorage.getItem('asesores');
        if (asesoresGuardados) {
          this.asesores = JSON.parse(asesoresGuardados);
          console.log('Asesores cargados desde localStorage:', this.asesores);
        } else {
          // Si no hay asesores, crear algunos por defecto
          this.asesores = [
            {
              id: 39,
              nombre: 'Erik Gerardo',
              apellidos: 'Martínez Galindo',
              email: 'erik.galindo@utcv.edu.mx',
              telefono: '(455)7389011',
              carrera_id: 7
            },
            {
              id: 21,
              nombre: 'Erik Gerardo',
              apellidos: 'Bolaños Sánchez',
              email: 'erik.martinez@utcv.edu.mx',
              telefono: null,
              carrera_id: 7
            }
          ];
          // Guardar en localStorage
          localStorage.setItem('asesores', JSON.stringify(this.asesores));
          console.log('Asesores por defecto creados y guardados:', this.asesores);
        }
      } catch (error) {
        console.error('Error cargando asesores desde localStorage:', error);
        this.asesores = [];
      }
    }
  }

  cargarCarreras() {
    try {
      // Obtener carreras del localStorage
      const carrerasGuardadas = localStorage.getItem('carreras');
      if (carrerasGuardadas) {
        this.carreras = JSON.parse(carrerasGuardadas);
        console.log('Carreras cargadas desde localStorage:', this.carreras);
      } else {
        // Si no hay carreras, crear algunas por defecto
        this.carreras = [
          { id: 1, nombre: 'Agricultura Sustentable y Protegida', nivel: 'TSU' },
          { id: 2, nombre: 'Desarrollo de Negocios área Mercadotecnia', nivel: 'TSU' },
          { id: 3, nombre: 'Gastronomía', nivel: 'TSU' },
          { id: 4, nombre: 'Mecánica Automotriz', nivel: 'TSU' },
          { id: 5, nombre: 'Logística área Cadena de Suministros', nivel: 'TSU' },
          { id: 6, nombre: 'Nanotecnología área Materiales', nivel: 'TSU' },
          { id: 7, nombre: 'Tecnologías de la Información', nivel: 'TSU' },
          { id: 8, nombre: 'Mecatrónica área Automatización', nivel: 'TSU' },
          { id: 9, nombre: 'Energías Renovables área Calidad y Ahorro de Energía', nivel: 'TSU' },
          { id: 10, nombre: 'Procesos Alimentarios', nivel: 'TSU' },
          { id: 11, nombre: 'Mantenimiento Industrial', nivel: 'TSU' },
          { id: 12, nombre: 'Mantenimiento área Petróleo', nivel: 'TSU' },
          { id: 13, nombre: 'Turismo área Hotelería', nivel: 'TSU' },
          { id: 14, nombre: 'Gestión Integral del Riesgo de Desastres', nivel: 'TSU' },
          { id: 17, nombre: 'Mecatrónica', nivel: 'ING' },
          { id: 18, nombre: 'Energías Renovables', nivel: 'ING' },
          { id: 19, nombre: 'Nanotecnología', nivel: 'ING' },
          { id: 20, nombre: 'Logística', nivel: 'ING' },
          { id: 21, nombre: 'Desarrollo de Negocios', nivel: 'ING' },
          { id: 23, nombre: 'Turismo', nivel: 'ING' }
        ];
        // Guardar en localStorage
        localStorage.setItem('carreras', JSON.stringify(this.carreras));
        console.log('Carreras por defecto creadas y guardadas:', this.carreras);
      }
    } catch (error) {
      console.error('Error cargando carreras desde localStorage:', error);
      this.carreras = [];
    }
  }

  onAsesorChange() {
    if (this.formData.asesorAcademicoId) {
      this.asesorSeleccionado = this.asesores.find(a => a.id == this.formData.asesorAcademicoId);
      if (this.asesorSeleccionado) {
        // Auto-completar los campos del asesor
        this.formData.nombreAsesorAcademico = `${this.asesorSeleccionado.apellidos} ${this.asesorSeleccionado.nombre}`;
        this.formData.emailAsesorAcademico = this.asesorSeleccionado.email;
        this.formData.telefonoAsesorAcademico = this.asesorSeleccionado.telefono;
      }
    }
  }
}
