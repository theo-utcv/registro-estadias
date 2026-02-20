import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WelcomeBannerComponent, WelcomeBannerConfig } from '../../../shared/welcome-banner/welcome-banner.component';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-estadisticas-asesor',
  standalone: true,
  imports: [CommonModule, WelcomeBannerComponent],
  templateUrl: './estadisticas.component.html',
  styleUrls: ['./estadisticas.component.css']
})
export class EstadisticasComponent implements OnInit {
  estadisticas: any = {};
  loading = true;

  // Configuración del banner de bienvenida
  welcomeConfig: WelcomeBannerConfig = {
    title: 'Estadísticas del Asesor',
    subtitle: 'Resumen detallado de tu actividad como asesor académico',
    variant: 'asesor'
  };

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.cargarEstadisticas();
  }

  cargarEstadisticas(): void {
    this.loading = true;
    this.apiService.obtenerEstadisticasAsesor().subscribe({
      next: (data) => {
        this.estadisticas = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar estadísticas:', error);
        this.loading = false;
      }
    });
  }

  calcularPorcentaje(valor: number, total: number): number {
    if (total === 0) return 0;
    return Math.round((valor / total) * 100);
  }
} 