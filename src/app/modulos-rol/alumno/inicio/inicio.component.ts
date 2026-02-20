import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ApiService } from '../../../services/api.service';
import { WelcomeBannerComponent, WelcomeBannerConfig } from '../../../shared/welcome-banner/welcome-banner.component';

interface EstadisticasEstadia {
  borrador: number;
  enviada: number;
  enRevision: number;
  aprobada: number;
  finalizada: number;
}

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, RouterModule, WelcomeBannerComponent],
  templateUrl: './inicio.component.html',
  styleUrls: ['./inicio.component.css']
})
export class InicioComponent implements OnInit {
  welcomeConfig: WelcomeBannerConfig = {
    title: 'Bienvenido',
    subtitle: 'Panel de control del estudiante',
    variant: 'alumno'
  };

  userName: string = 'Estudiante'; // valor inicial seguro
  asesorNombre: string = 'No asignado aún';
  carreraNombre: string = 'Carrera no especificada';

  estadisticas: EstadisticasEstadia = {
    borrador: 0,
    enviada: 0,
    enRevision: 0,
    aprobada: 0,
    finalizada: 0
  };

  progresoEstadia: number = 0;
  progresoDocumentos: number = 0;
  notificaciones: any[] = [];

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // 1. Intentar cargar desde el usuario guardado en login
    const usuarioGuardado = this.authService.getUsuarioActual();
    console.log('Usuario guardado desde login:', usuarioGuardado);

    if (usuarioGuardado) {
      this.construirNombreDesdeObjeto(usuarioGuardado);
    }

    // 2. Cargar perfil fresco desde el API (más confiable)
    this.cargarPerfilDelApi();

    // 3. Otras cargas (estadísticas y notificaciones mock por ahora)
    this.cargarEstadisticasMock();
    this.cargarNotificacionesMock();
  }

  // Función reutilizable para construir el nombre completo
  private construirNombreDesdeObjeto(obj: any): void {
    const nombre = obj.nombre || 'Estudiante';
    const apellidos = [
      obj.apellidopaterno || '',
      obj.apellidomaterno || ''
    ].filter(Boolean).join(' ').trim();

    this.userName = [nombre, apellidos].filter(Boolean).join(' ').trim() || 'Estudiante';
    console.log('Nombre construido:', this.userName);

    this.actualizarBanner();
  }

  // Carga el perfil fresco desde /auth/me
  private cargarPerfilDelApi(): void {
    this.apiService.obtenerPerfil().subscribe({
      next: (respuesta) => {
        console.log('Respuesta completa del /auth/me:', respuesta);

        const perfil = respuesta?.data || respuesta; // ajusta según tu estructura real
        console.log('Perfil extraído:', perfil);

        this.construirNombreDesdeObjeto(perfil);

        // Carrera y asesor (puedes mejorar cuando agregues al backend)
        this.carreraNombre = perfil.carrera || 'Carrera no especificada';
        this.asesorNombre = perfil.asesor || 'No asignado aún';
      },
      error: (err) => {
        console.error('Error al cargar perfil:', err);
        this.userName = 'Estudiante (error al cargar)';
        this.actualizarBanner();
      }
    });
  }

  private actualizarBanner(): void {
    this.welcomeConfig = {
      title: `¡Hola, ${this.userName}!`,
      subtitle: 'Aquí puedes gestionar tus estadías y ver tu progreso',
      variant: 'alumno'
    };
  }

  // Temporal: estadísticas mock
  private cargarEstadisticasMock(): void {
    this.estadisticas = {
      borrador: 1,
      enviada: 0,
      enRevision: 0,
      aprobada: 0,
      finalizada: 0
    };

    const total = Object.values(this.estadisticas).reduce((a, b) => a + b, 0);
    this.progresoEstadia = total > 0 ? Math.round((this.estadisticas.finalizada / total) * 100) : 0;
    this.progresoDocumentos = 15; // mock
  }

  // Temporal: notificaciones mock
  private cargarNotificacionesMock(): void {
    this.notificaciones = [
      { tipo: 'info', titulo: 'Bienvenido', mensaje: 'Cuenta activada', tiempo: 'Hace 2 días' },
      { tipo: 'warning', titulo: 'Fecha límite', mensaje: 'Completa antes del 15/12', tiempo: 'Hace 1 día' }
    ];
  }

  // Navegación
  navegarA(ruta: string): void {
    this.router.navigate([ruta]);
  }

  // Iconos de notificaciones (lo mismo que tenías)
  getNotificationIcon(tipo: string): string {
    const icons: { [key: string]: string } = {
      info: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
      warning: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z',
      success: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
      error: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z'
    };
    return icons[tipo] || icons['info'];
  }
}