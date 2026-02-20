import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WelcomeBannerComponent, WelcomeBannerConfig } from '../../../shared/welcome-banner/welcome-banner.component';

// Importar ApiService para datos reales
import { ApiService } from '../../../services/api.service';

// Remover datos simulados
// import { ALUMNOS } from '../../../data/alumnos';

interface Estudiante {
  id: number;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  carrera_nombre: string;
  matricula: string;
  email: string;
  telefono: string;
  rol: string;
  created_at: string;
}

@Component({
  selector: 'app-alumnos',
  standalone: true,
  imports: [CommonModule, FormsModule, WelcomeBannerComponent],
  templateUrl: './alumnos.component.html',
  styleUrls: ['./alumnos.component.css']
})
export class AlumnosComponent implements OnInit {
  searchTerm: string = '';
  estudiantes: Estudiante[] = [];
  isLoading: boolean = false;
  error: string | null = null;

  // Configuración del banner de bienvenida
  welcomeConfig: WelcomeBannerConfig = {
    title: 'Gestión de Alumnos',
    subtitle: 'Administra el registro estudiantil del sistema',
    variant: 'admin'
  };

  // Constructor con ApiService
  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.cargarAlumnos();
  }

  // Método para cargar alumnos reales
  cargarAlumnos(): void {
    this.isLoading = true;
    this.error = null;

    this.apiService.obtenerAlumnos().subscribe({
      next: (data) => {
        console.log('Datos recibidos de alumnos:', data);
        this.estudiantes = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error al obtener alumnos:', err);
        this.error = 'Error al cargar los datos de alumnos';
        this.isLoading = false;
      }
    });
  }

  get estudiantesFiltrados(): Estudiante[] {
    if (!this.searchTerm.trim()) return this.estudiantes;

    const term = this.searchTerm.toLowerCase();
    return this.estudiantes.filter(est => {
      const nombreCompleto = `${est.nombre} ${est.apellido_paterno} ${est.apellido_materno}`.toLowerCase();
      return nombreCompleto.includes(term) ||
             est.matricula?.toLowerCase().includes(term) ||
             est.carrera_nombre?.toLowerCase().includes(term) ||
             est.email?.toLowerCase().includes(term);
    });
  }

  clearSearch(): void {
    this.searchTerm = '';
  }

  visualizar(estudiante: Estudiante): void {
    const nombreCompleto = `${estudiante.nombre} ${estudiante.apellido_paterno} ${estudiante.apellido_materno}`;
    alert(`Visualizando información de: ${nombreCompleto}`);
  }

  descargar(estudiante: Estudiante): void {
    const nombreCompleto = `${estudiante.nombre} ${estudiante.apellido_paterno} ${estudiante.apellido_materno}`;
    const dataStr = JSON.stringify(estudiante, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${estudiante.matricula}_${nombreCompleto.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
