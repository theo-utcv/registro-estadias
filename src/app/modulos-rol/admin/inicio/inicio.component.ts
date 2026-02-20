import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ApiService } from '../../../services/api.service';
import { WelcomeBannerComponent, WelcomeBannerConfig } from '../../../shared/welcome-banner/welcome-banner.component';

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
    subtitle: 'Panel de administración del sistema',
    variant: 'admin'
  };

  userName: string = '';
  estadisticas: any = {};
  actividadesRecientes: any[] = [];

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    const usuario = this.authService.getUsuarioActual();
    if (usuario) {
      this.userName = `${usuario.nombre} ${usuario.apellidos}`;
    }
    
    this.cargarEstadisticas();
    this.cargarActividadesRecientes();
  }

  cargarEstadisticas() {
    this.apiService.obtenerDashboard().subscribe({
      next: (response) => {
        if (response.success) {
          const stats = response.estadisticas;
          this.estadisticas = {
            totalUsuarios: stats.total_usuarios || 0,
            totalEstadias: stats.total_estadias || 0,
            estadiasPendientes: stats.estadias_pendientes || 0,
            totalAlumnos: stats.total_alumnos || 0,
            totalAsesores: stats.total_asesores || 0,
            totalAdmins: stats.total_admins || 0,
            estadiasBorrador: stats.estadias_borrador || 0,
            estadiasEnviadas: stats.estadias_enviadas || 0,
            estadiasEnRevision: stats.estadias_en_revision || 0,
            estadiasAprobadasAsesor: stats.estadias_aprobadas_asesor || 0,
            estadiasFinalizadas: stats.estadias_finalizadas || 0
          };
        }
      },
      error: (error) => {
        console.error('Error cargando estadísticas:', error);
        // Usar valores por defecto en caso de error
        this.estadisticas = {
          totalUsuarios: 0,
          totalEstadias: 0,
          estadiasPendientes: 0,
          totalAlumnos: 0,
          totalAsesores: 0,
          totalAdmins: 0,
          estadiasBorrador: 0,
          estadiasEnviadas: 0,
          estadiasEnRevision: 0,
          estadiasAprobadasAsesor: 0,
          estadiasFinalizadas: 0
        };
      }
    });
  }

  cargarActividadesRecientes() {
    // Aquí cargarías las actividades reales del sistema
    this.actividadesRecientes = [
      {
        tipo: 'user',
        accion: 'Nuevo usuario registrado',
        descripcion: 'Alumno: Juan Pérez - Carrera: TIC',
        tiempo: 'Hace 30 minutos'
      },
      {
        tipo: 'estadia',
        accion: 'Estadía aprobada',
        descripcion: 'Sistema de Gestión - Alumno: María García',
        tiempo: 'Hace 2 horas'
      },
      {
        tipo: 'admin',
        accion: 'Configuración actualizada',
        descripcion: 'Fechas límite del semestre',
        tiempo: 'Hace 1 día'
      }
    ];
  }

  getIconPath(tipo: string): string {
    const icons: { [key: string]: string } = {
      user: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
      estadia: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      admin: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'
    };
    return icons[tipo] || '';
  }

  // Método simple para navegar a las secciones
  navegarA(route: string) {
    this.router.navigate([route]);
  }
}
