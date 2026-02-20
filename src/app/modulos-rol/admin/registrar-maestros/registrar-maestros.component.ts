import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { WelcomeBannerComponent, WelcomeBannerConfig } from '../../../shared/welcome-banner/welcome-banner.component';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-registrar-maestros',
  templateUrl: './registrar-maestros.component.html',
  styleUrls: ['./registrar-maestros.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, WelcomeBannerComponent]
})
export class RegistrarMaestrosComponent implements OnInit {
  maestroForm: FormGroup;
  carreras: any[] = [];
  isLoading = false;
  mensajeExito = '';
  mensajeError = '';
  showPassword = false;

  welcomeConfig: WelcomeBannerConfig = {
    title: 'Registrar Maestros',
    subtitle: 'Crear cuentas de maestros para el sistema',
    variant: 'admin'
  };

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private authService: AuthService
  ) {
    this.maestroForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellidos: ['', [Validators.required, Validators.minLength(2)]],
      correo: ['', [Validators.required, Validators.email]],
      telefono: ['', [Validators.required, Validators.pattern(/^[0-9-+\s()]+$/)]],
      carrera_id: ['', Validators.required],
      contrasena: ['', [Validators.required, Validators.minLength(6)]],
      confirmarContrasena: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit(): void {
    this.cargarCarreras();
  }

  cargarCarreras(): void {
    this.apiService.obtenerCarreras().subscribe({
      next: (response: any) => {
        // Verificar si la respuesta tiene la estructura esperada
        let carreras: any[] = [];
        if (response && typeof response === 'object' && 'success' in response && Array.isArray(response.carreras)) {
          carreras = response.carreras;
        } else if (Array.isArray(response)) {
          carreras = response;
        } else {
          console.error('❌ Formato de respuesta inesperado:', response);
          this.mensajeError = 'Formato de respuesta inesperado al cargar carreras';
          return;
        }
        
        // Procesar carreras: quitar TSU/ING, eliminar duplicados y mantener solo las versiones más completas
        this.carreras = this.procesarCarreras(carreras);
        
        if (this.carreras.length === 0) {
          console.warn('⚠️ No se encontraron carreras después del procesamiento');
        }
      },
      error: (error) => {
        console.error('❌ Error cargando carreras:', error);
        this.mensajeError = 'Error cargando las carreras disponibles';
      }
    });
  }

  private procesarCarreras(carreras: any[]): any[] {
    if (!Array.isArray(carreras) || carreras.length === 0) {
      return [];
    }
    
    // Crear un Map para eliminar duplicados y mantener solo las versiones más completas
    const carrerasUnicas = new Map<string, any>();
    
    carreras.forEach((carrera) => {
      if (!carrera || !carrera.nombre) {
        return;
      }
      
      // Extraer solo el nombre de la carrera (sin TSU/ING)
      let nombreCarrera = carrera.nombre.trim();
      
      // Si el nombre contiene " - ", extraer solo la parte después del guión
      if (nombreCarrera.includes(' - ')) {
        const partes = nombreCarrera.split(' - ');
        if (partes.length > 1) {
          nombreCarrera = partes[1].trim();
        }
      }
      
      // Verificar si ya existe una carrera con un nombre similar
      let carreraExistente = null;
      let nombreExistente = '';
      
      for (const [nombre, carreraMap] of carrerasUnicas.entries()) {
        // Si la carrera existente comienza con el nombre actual o viceversa
        if (nombre.startsWith(nombreCarrera) || nombreCarrera.startsWith(nombre)) {
          carreraExistente = carreraMap;
          nombreExistente = nombre;
          break;
        }
      }
      
      if (carreraExistente) {
        // Si la nueva carrera es más larga, reemplazar la existente
        if (nombreCarrera.length > nombreExistente.length) {
          carrerasUnicas.delete(nombreExistente);
          carrerasUnicas.set(nombreCarrera, {
            id: carrera.id,
            nombre: nombreCarrera,
            nivel: carrera.nivel
          });
        }
        // Si la existente es más larga, mantenerla (no hacer nada)
      } else {
        // Si no hay conflicto, agregar normalmente
        carrerasUnicas.set(nombreCarrera, {
          id: carrera.id,
          nombre: nombreCarrera,
          nivel: carrera.nivel
        });
      }
    });
    
    // Convertir el Map a array y ordenar alfabéticamente
    return Array.from(carrerasUnicas.values()).sort((a, b) => 
      a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' })
    );
  }

  passwordMatchValidator(form: FormGroup): { [key: string]: boolean } | null {
    const contrasena = form.get('contrasena');
    const confirmarContrasena = form.get('confirmarContrasena');
    
    if (contrasena && confirmarContrasena && contrasena.value !== confirmarContrasena.value) {
      return { 'passwordMismatch': true };
    }
    return null;
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  trackByCarrera(index: number, carrera: any): number {
    return carrera.id;
  }

  onSubmit(): void {
    if (this.maestroForm.valid) {
      this.isLoading = true;
      this.mensajeExito = '';
      this.mensajeError = '';

      const datosMaestro = {
        ...this.maestroForm.value,
        rol: 'asesor'
      };

      // Remover confirmarContrasena del objeto
      delete datosMaestro.confirmarContrasena;

      console.log('Registrando maestro:', datosMaestro);

      this.apiService.registro(datosMaestro).subscribe({
        next: (response) => {
          console.log('Maestro registrado exitosamente:', response);
          this.mensajeExito = `Maestro ${datosMaestro.nombre} ${datosMaestro.apellidos} registrado exitosamente`;
          this.maestroForm.reset();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('❌ Error registrando maestro:', error);
          this.mensajeError = error.error?.message || 'Error al registrar el maestro';
          this.isLoading = false;
        }
      });
    } else {
      this.marcarCamposInvalidos();
    }
  }

  marcarCamposInvalidos(): void {
    Object.keys(this.maestroForm.controls).forEach(key => {
      const control = this.maestroForm.get(key);
      if (control?.invalid) {
        control.markAsTouched();
      }
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.maestroForm.get(fieldName);
    if (field?.invalid && field?.touched) {
      if (field.errors?.['required']) {
        return 'Este campo es requerido';
      }
      if (field.errors?.['email']) {
        return 'Formato de email inválido';
      }
      if (field.errors?.['minlength']) {
        return `Mínimo ${field.errors['minlength'].requiredLength} caracteres`;
      }
      if (field.errors?.['pattern']) {
        return 'Formato inválido';
      }
    }
    return '';
  }

  getPasswordError(): string {
    const field = this.maestroForm.get('confirmarContrasena');
    if (this.maestroForm.errors?.['passwordMismatch'] && field?.touched) {
      return 'Las contraseñas no coinciden';
    }
    return '';
  }
}
