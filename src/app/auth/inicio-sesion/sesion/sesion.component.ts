import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

interface LoginData {
  correo: string;
  contrasena: string;
}

@Component({
  selector: 'app-sesion',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './sesion.component.html',
  styleUrl: './sesion.component.css',
})
export class SesionComponent implements OnInit {
  loginData: LoginData = {
    correo: '',
    contrasena: '',
  };

  mensajeError: string | null = null;
  loading = false;
  showPassword = false;

  constructor(private authService: AuthService) { }

  // Expresiones regulares para validación de correo
  alumnoRegex = /^\d{5}[a-zA-Z]\d{6}@utcv\.edu\.mx$/;
  maestroRegex = /^[a-zA-Z]+\.[a-zA-Z]+@utcv\.edu\.mx$/;
  adminRegex = /^admin@utcv\.edu\.mx$/;

  ngOnInit(): void {
    // Si ya está autenticado, redirigir

    /*
    if (this.authService.isAuthenticated()) {
      const usuario = this.authService.getUsuarioActual();
      if (usuario) {
        this.authService.redirigirSegunRol(usuario.rol);
      }
    }

    */
  }

  validarCorreo(): boolean {
    const correo = this.loginData.correo.trim();

    if (
      this.alumnoRegex.test(correo) ||
      this.maestroRegex.test(correo) ||
      this.adminRegex.test(correo)
    ) {
      return true;
    }

    this.mensajeError = 'Correo no válido. Ingresa tu correo institucional';
    return false;
  }


  onSubmit(): void {
    this.mensajeError = null;

    if (!this.validarCorreo()) {
      return;
    }

    this.loading = true;

    this.authService.login(
      this.loginData.correo,
      this.loginData.contrasena
    ).subscribe({
      next: () => {
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;

        if (err.error?.message) {
          this.mensajeError = err.error.message;
        } else {
          this.mensajeError = 'Error al iniciar sesión';
        }
      }
    });
  }


  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  loginWithGoogle(): void {
    console.log('Iniciar sesión con Google');
  }
}
