import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

export interface Estadia {
  id: number;
  nombre_programa_educativo: string;
  empresa_nombre: string;
  estado: string;
  fecha_inicio_estadia: string;
  fecha_termino_estadia: string;
  alumno_nombre?: string;
  alumno_apellidos?: string;
  alumno_matricula?: string;
  asesor_nombre?: string;
  asesor_apellidos?: string;
  observaciones_rechazo?: string;
  comentarios_asesor?: string;
  comentarios_admin?: string;
  created_at: string;
  updated_at: string;
}

@Component({
  selector: 'app-estadia-card',
  standalone: true,
  imports: [CommonModule, MatMenuModule, MatIconModule, MatButtonModule],
  templateUrl: './estadia-card.component.html',
  styleUrls: ['./estadia-card.component.css']
})
export class EstadiaCardComponent {
  @Input() estadia!: Estadia;
  @Input() userRole: 'alumno' | 'asesor' | 'admin' = 'alumno';
  @Input() showActions: boolean = true;
  
  @Output() verDetalles = new EventEmitter<Estadia>();
  @Output() editar = new EventEmitter<Estadia>();
  @Output() eliminar = new EventEmitter<Estadia>();
  @Output() aprobar = new EventEmitter<Estadia>();
  @Output() rechazar = new EventEmitter<Estadia>();
  @Output() aprobarAdmin = new EventEmitter<Estadia>();

  getEstadoClass(): string {
    switch (this.estadia.estado) {
      case 'borrador': return 'estado-borrador';
      case 'enviada': return 'estado-enviada';
      case 'en_revision': return 'estado-revision';
      case 'aprobada_asesor': return 'estado-aprobada-asesor';
      case 'rechazada': return 'estado-rechazada';
      case 'finalizada': return 'estado-finalizada';
      default: return 'estado-default';
    }
  }

  getEstadoText(): string {
    switch (this.estadia.estado) {
      case 'borrador': return 'Borrador';
      case 'enviada': return 'Enviada';
      case 'en_revision': return 'En Revisión';
      case 'aprobada_asesor': return 'Aprobada por Asesor';
      case 'rechazada': return 'Rechazada';
      case 'finalizada': return 'Finalizada';
      default: return 'Desconocido';
    }
  }

  canEdit(): boolean {
    if (this.userRole === 'admin') return true;
    if (this.userRole === 'alumno' && this.estadia.estado === 'rechazada') return true;
    return false;
  }

  canDelete(): boolean {
    if (this.userRole === 'admin') return true;
    if (this.userRole === 'alumno' && this.estadia.estado === 'borrador') return true;
    return false;
  }

  canApprove(): boolean {
    return this.userRole === 'asesor' && 
           ['enviada', 'en_revision'].includes(this.estadia.estado);
  }

  canReject(): boolean {
    return this.userRole === 'asesor' && 
           ['enviada', 'en_revision'].includes(this.estadia.estado);
  }

  canApproveAdmin(): boolean {
    return this.userRole === 'admin' && 
           this.estadia.estado === 'aprobada_asesor';
  }

  onVerDetalles(): void {
    this.verDetalles.emit(this.estadia);
  }

  onEditar(): void {
    this.editar.emit(this.estadia);
  }

  onEliminar(): void {
    this.eliminar.emit(this.estadia);
  }

  onAprobar(): void {
    this.aprobar.emit(this.estadia);
  }

  onRechazar(): void {
    this.rechazar.emit(this.estadia);
  }

  onAprobarAdmin(): void {
    this.aprobarAdmin.emit(this.estadia);
  }
}












