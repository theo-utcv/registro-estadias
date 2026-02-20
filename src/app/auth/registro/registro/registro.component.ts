import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { ApiService } from '../../../services/api.service';

type TipoRegistro = 'INICIAL' | 'ALUMNO' | 'PERSONAL' | 'ADMIN' | null;

type Rol = 'ALUMNO' | 'DOCENTE' | 'JEFE_CARRERA' | null;

interface RegisterData {
  correo: string;
  contrasena: string;
  confirmContrasena: string;

  nombre?: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  telefono?: string;

  matricula?: string;
  extension?: string;
  programaEducativoId?: number;
  rol?: Rol;
}


@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.css'
})
export class RegistroComponent implements OnInit {

  programas: any[] = [];

  tipoRegistro: TipoRegistro = 'INICIAL';

  registerData: RegisterData = {
    correo: '',
    contrasena: '',
    confirmContrasena: ''
  };


  carreras: any[] = [];
  loading = false;
  errorMessage = '';
  successMessage = '';
  showPassword = false;

  constructor(private router: Router, private apiService: ApiService) { }

  ngOnInit(): void {
    this.cargarCarreras();
  }

  // ===============================
  // DETECCIÓN DE TIPO DE REGISTRO
  // ===============================
  detectarTipoCorreo(): void {
    this.errorMessage = '';
    this.tipoRegistro = 'INICIAL';
    this.registerData.rol = null;

    const correo = this.registerData.correo;

    if (!correo) {
      this.tipoRegistro = null;
      return;
    }

    const alumnoRegex = /^[0-9]{5}[a-zA-Z]{1}[0-9]{6}@utcv\.edu\.mx$/;
    const personalRegex = /^[a-zA-Z]+\.[a-zA-Z]+@utcv\.edu\.mx$/;

    if (alumnoRegex.test(correo)) {
      this.tipoRegistro = 'ALUMNO';
      this.registerData.rol = 'ALUMNO';
      return;
    }

    if (personalRegex.test(correo)) {
      this.tipoRegistro = 'PERSONAL';
      return;
    }

    this.errorMessage = 'El correo no cumple con un formato institucional válido';
  }

  // ===============================
  // CARRERAS / PROGRAMAS
  // ===============================
  cargarCarreras(): void {
    this.apiService.obtenerCarreras().subscribe({
      next: (response) => {                     // ← response es el objeto completo
        console.log('Respuesta completa de la API:', response);

        // Extrae SOLO el array que está dentro de "data"
        if (response.success && Array.isArray(response.data)) {
          this.programas = response.data;
          console.log('Programas extraídos:', this.programas);
        } else {
          console.warn('La API no devolvió un array en "data"');
          this.programas = [];
        }
      },
      error: (err) => {
        console.error('Error cargando programas:', err);
        this.errorMessage = 'No pudimos cargar los programas educativos.';

        // fallback opcional
        const dataLocal = localStorage.getItem('carreras');
        if (dataLocal) {
          this.programas = JSON.parse(dataLocal);
        }
      }
    });
  }

  // ===============================
  // ENVÍO DEL FORMULARIO
  // ===============================
  onSubmit(): void {
    if (!this.isFormValid()) return;

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Prepara los datos que espera tu backend
    // Ajusta los nombres de campos según lo que tu API espera (revisa tu endpoint /auth/register)
    const datosRegistro = {
      correo: this.registerData.correo,
      contrasena: this.registerData.contrasena,
      // Cambia "rol" por "roles" y envíalo como ARRAY
      roles: this.registerData.rol ? [this.registerData.rol] : ['ALUMNO'],

      nombre: this.registerData.nombre,
      apellidoPaterno: this.registerData.apellidoPaterno,
      apellidoMaterno: this.registerData.apellidoMaterno || '',
      telefono: this.registerData.telefono || '',

      ...(this.tipoRegistro === 'ALUMNO' && { matricula: this.registerData.matricula, programaEducativoId: Number(this.registerData.programaEducativoId) }),
      ...(this.tipoRegistro === 'PERSONAL' && {
        programaEducativoId: Number(this.registerData.programaEducativoId),
        extension: this.registerData.extension || ''
      })
    };

    console.log('Datos que se enviarán al registro:', datosRegistro); // ← para depurar

    this.apiService.registro(datosRegistro).subscribe({
      next: (response) => {
        console.log('Registro exitoso:', response);
        this.successMessage = '¡Registro exitoso! Redirigiendo al login...';
        this.loading = false;

        setTimeout(() => {
          this.router.navigate(['/sesion']);
        }, 1500);
      },
      error: (err) => {
        console.error('Error en el registro:', err);
        this.errorMessage = err.error?.message || 'Error al registrar. Revisa los datos e intenta de nuevo.';
        this.loading = false;
      }
    });
  }

  // ===============================
  // VALIDACIONES
  // ===============================
  private isFormValid(): boolean {
    const d = this.registerData;

    if (!d.correo || !d.contrasena || !d.confirmContrasena) return false;
    if (d.contrasena !== d.confirmContrasena) return false;

    // datos persona
    if (!d.nombre || !d.apellidoPaterno) return false;

    if (this.tipoRegistro === 'ALUMNO') {
      return !!d.matricula;
    }

    if (this.tipoRegistro === 'PERSONAL') {
      return !!d.rol && !!d.programaEducativoId;
    }

    return false;
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }
}
