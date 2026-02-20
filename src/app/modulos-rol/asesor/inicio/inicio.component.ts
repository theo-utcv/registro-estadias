import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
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
    subtitle: 'Panel de control del asesor académico',
    variant: 'asesor'
  };

  userName: string = '';

  constructor(private authService: AuthService) {}

  ngOnInit() {
    const usuario = this.authService.getUsuarioActual();
    if (usuario) {
      this.userName = `${usuario.nombre} ${usuario.apellidos}`;
    }
  }
} 