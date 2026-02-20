import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WelcomeBannerComponent, WelcomeBannerConfig } from '../../../shared/welcome-banner/welcome-banner.component';


@Component({
  selector: 'app-revisiones-asesor',
  standalone: true,
  imports: [CommonModule, FormsModule, WelcomeBannerComponent],
  templateUrl: './revisiones.component.html',
  styleUrls: ['./revisiones.component.css']
})
export class RevisionesComponent implements OnInit {
  estadiasPendientes: any[] = [];
  loading = true;
  estadiaSeleccionada: any = null;
  comentarios = '';
  decision = 'aprobado';

  // Configuración del banner de bienvenida
  welcomeConfig: WelcomeBannerConfig = {
    title: 'Revisiones Pendientes',
    subtitle: 'Revisa y aprueba las estadías enviadas por los alumnos',
    variant: 'asesor'
  };

  constructor() {}

  ngOnInit(): void {
    this.cargarEstadiasPendientes();
  }

  cargarEstadiasPendientes(): void {
    this.loading = true;
    try {
      // Cargar estadías desde localStorage
      const estadiasGuardadas = localStorage.getItem('estadias');
      if (estadiasGuardadas) {
        const todasLasEstadias = JSON.parse(estadiasGuardadas);
        // Filtrar solo estadías en estado 'enviada' (pendientes de revisión)
        this.estadiasPendientes = todasLasEstadias.filter((estadia: any) => 
          estadia.estado === 'enviada'
        );
        console.log('Estadías pendientes cargadas desde localStorage:', this.estadiasPendientes);
      } else {
        this.estadiasPendientes = [];
        console.log('No hay estadías guardadas en localStorage');
      }
      this.loading = false;
    } catch (error) {
      console.error('Error al cargar estadías desde localStorage:', error);
      this.estadiasPendientes = [];
      this.loading = false;
    }
  }

  seleccionarEstadia(estadia: any): void {
    console.log('Estadía seleccionada:', estadia);
    console.log('Propiedades disponibles:', Object.keys(estadia));
    this.estadiaSeleccionada = estadia;
    this.comentarios = '';
    this.decision = 'aprobado';
  }

  revisarEstadia(): void {
    if (!this.estadiaSeleccionada) return;

    try {
      // Obtener estadías actuales del localStorage
      const estadiasGuardadas = localStorage.getItem('estadias');
      let todasLasEstadias = estadiasGuardadas ? JSON.parse(estadiasGuardadas) : [];

      // Encontrar y actualizar la estadía revisada
      const index = todasLasEstadias.findIndex((e: any) => e.id === this.estadiaSeleccionada.id);
      if (index !== -1) {
        // Actualizar estado y agregar comentarios del asesor
        todasLasEstadias[index].estado = this.decision === 'aprobado' ? 'aprobada' : 'rechazada';
        todasLasEstadias[index].comentarios_asesor = this.comentarios;
        todasLasEstadias[index].revisada_at = new Date().toISOString();

        // Guardar en localStorage
        localStorage.setItem('estadias', JSON.stringify(todasLasEstadias));
        
        console.log('Estadía revisada exitosamente:', todasLasEstadias[index]);
        alert(`Estadía ${this.decision === 'aprobado' ? 'aprobada' : 'rechazada'} exitosamente`);
        
        // Limpiar selección y recargar
        this.estadiaSeleccionada = null;
        this.cargarEstadiasPendientes();
      }
    } catch (error) {
      console.error('Error al revisar estadía:', error);
      alert('Error al procesar la revisión. Por favor, intenta nuevamente.');
    }
  }

  cancelarRevision(): void {
    this.estadiaSeleccionada = null;
    this.comentarios = '';
  }
} 