import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WelcomeBannerComponent, WelcomeBannerConfig } from '../../../shared/welcome-banner/welcome-banner.component';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-estadias-asesor',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, WelcomeBannerComponent],
  templateUrl: './estadias.component.html',
  styleUrls: ['./estadias.component.css']
})
export class EstadiasComponent implements OnInit {
  estadias: any[] = [];
  loading = true;
  error: string | null = null;
  searchTerm: string = '';

  // Configuración del banner de bienvenida
  welcomeConfig: WelcomeBannerConfig = {
    title: 'Alumnos Asignados',
    subtitle: 'Gestiona los alumnos que tienes asignados como asesor académico',
    variant: 'asesor'
  };

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.cargarEstadias();
  }

  cargarEstadias(): void {
    this.loading = true;
    this.error = null;
    
    console.log('🔄 Iniciando carga de estadías asignadas...');
    
    this.apiService.obtenerEstadiasAsignadas().subscribe({
      next: (response: any) => {
        console.log('📥 Respuesta completa de la API:', response);
        
        // El backend devuelve { estadias: [...] }
        this.estadias = response.estadias || response || [];
        this.loading = false;
        
        console.log('Alumnos asignados cargados:', this.estadias);
        console.log('Total de alumnos:', this.estadias.length);
        
        // Verificar la estructura de cada alumno
        if (this.estadias.length > 0) {
          console.log('Primer alumno:', this.estadias[0]);
        }
      },
      error: (error: any) => {
        console.error('Error al cargar alumnos asignados:', error);
        console.error('Detalles del error:', {
          status: error.status,
          message: error.message,
          error: error.error
        });
        this.error = 'Error al cargar los datos de alumnos asignados';
        this.loading = false;
      }
    });
  }

  // Obtener alumnos filtrados por búsqueda
  get alumnosFiltrados(): any[] {
    if (!this.searchTerm.trim()) return this.estadias;

    const term = this.searchTerm.toLowerCase();
    return this.estadias.filter(alumno => {
      const nombreCompleto = `${alumno.nombre || ''} ${alumno.alumno_apellidos || ''}`.toLowerCase();
      return nombreCompleto.includes(term) ||
             alumno.alumno_matricula?.toLowerCase().includes(term) ||
             alumno.carrera_nombre?.toLowerCase().includes(term);
    });
  }

  // Limpiar búsqueda
  clearSearch(): void {
    this.searchTerm = '';
  }

  // Ver estadía del alumno
  verEstadia(alumno: any): void {
    const nombreCompleto = `${alumno.nombre || ''} ${alumno.alumno_apellidos || ''}`;
    alert(`Ver estadía de: ${nombreCompleto}`);
    // Aquí podrías navegar a la estadía específica o abrir un modal
  }

  // Descargar información del alumno
  descargar(alumno: any): void {
    const nombreCompleto = `${alumno.nombre || ''} ${alumno.alumno_apellidos || ''}`;
    const dataStr = JSON.stringify(alumno, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${alumno.matricula || 'alumno'}_${nombreCompleto.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Obtener clase CSS para el estado de la estadía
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

  // Obtener texto para el estado de la estadía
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