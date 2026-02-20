import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarAsesorComponent } from './sidebar/sidebar.component';

@Component({
  selector: 'app-asesor',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarAsesorComponent],
  templateUrl: './asesor.component.html',
  styleUrls: ['./asesor.component.css']
})
export class AsesorComponent {
  // Componente principal del asesor
} 