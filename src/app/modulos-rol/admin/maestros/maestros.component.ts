import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WelcomeBannerComponent, WelcomeBannerConfig } from '../../../shared/welcome-banner/welcome-banner.component';

// Importar ApiService para datos reales
import { ApiService } from '../../../services/api.service';

// Remover datos simulados - ARCHIVO ELIMINADO
// import { MAESTROS } from '../../../data/maestros';

interface Profesor {
  id: number;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  carrera_nombre: string;
  email: string;
  telefono: string;
  rol: string;
  created_at: string;
}

@Component({
  selector: 'app-maestros',
  standalone: true,
  imports: [CommonModule, FormsModule, WelcomeBannerComponent],
  templateUrl: './maestros.component.html',
  styleUrls: ['./maestros.component.css']
})
export class MaestrosComponent implements OnInit {
  searchTerm: string = '';
  profesores: Profesor[] = [];
  isLoading: boolean = false;
  error: string | null = null;

  // Configuración del banner de bienvenida
  welcomeConfig: WelcomeBannerConfig = {
    title: 'Gestión de Maestros',
    subtitle: 'Administra el registro del profesorado del sistema',
    variant: 'admin'
  };

  // Constructor con ApiService
  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.cargarMaestros();
  }

  // Método para cargar maestros reales
  cargarMaestros(): void {
    this.isLoading = true;
    this.error = null;

    this.apiService.obtenerMaestros().subscribe({
      next: (data) => {
        console.log('Datos recibidos de maestros:', data);
        this.profesores = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error al obtener maestros:', err);
        this.error = 'Error al cargar los datos de maestros';
        this.isLoading = false;
      }
    });
  }

  get profesoresFiltrados(): Profesor[] {
    if (!this.searchTerm.trim()) return this.profesores;

    const term = this.searchTerm.toLowerCase();
    return this.profesores.filter(prof => {
      const nombreCompleto = `${prof.nombre} ${prof.apellido_paterno} ${prof.apellido_materno}`.toLowerCase();
      return nombreCompleto.includes(term) ||
             prof.carrera_nombre?.toLowerCase().includes(term) ||
             prof.email?.toLowerCase().includes(term);
    });
  }

  clearSearch(): void {
    this.searchTerm = '';
  }

  visualizar(profesor: Profesor): void {
    const nombreCompleto = `${profesor.nombre} ${profesor.apellido_paterno} ${profesor.apellido_materno}`;
    alert(`Visualizando información de: ${nombreCompleto}`);
  }

  descargar(profesor: Profesor): void {
    const nombreCompleto = `${profesor.nombre} ${profesor.apellido_paterno} ${profesor.apellido_materno}`;
    const dataStr = JSON.stringify(profesor, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profesor.rol}_${nombreCompleto.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(link);
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
