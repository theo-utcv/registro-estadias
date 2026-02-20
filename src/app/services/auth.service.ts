import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Usuario {
  id: number;
  nombre: string;
  apellidos: string;
  apellidopaterno: string;
  apellidomaterno: string;
  correo: string;
  rol: string;
  programaEducativoId?: number;
  carrera?: string;
  matricula?: string;
  departamento?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private usuarioActual = new BehaviorSubject<Usuario | null>(null);
  public usuario$ = this.usuarioActual.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.cargarUsuarioDesdeStorage();
  }

  private cargarUsuarioDesdeStorage(): void {
    const token = localStorage.getItem('token');
    const usuarioData = localStorage.getItem('usuario');

    if (token && usuarioData) {
      try {
        const usuario = JSON.parse(usuarioData);
        this.usuarioActual.next(usuario);
      } catch (error) {
        this.logout();
      }
    }
  }

  login(correo: string, contrasena: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/auth/login`, { correo, contrasena })
      .pipe(
        tap(response => {
          const data = response.data;


          if (data?.token && data?.user) {
            localStorage.setItem('token', data.token);

            // Usuario completo + normalización de apellidos
            const userData = data.user;

            console.log('Datos crudos del backend (user):', data.user);

            const usuario = {
              ...userData,
              rol: userData.roles?.[0] || '',
              apellidos: userData.apellidos
            };

            localStorage.setItem('usuario', JSON.stringify(usuario));
            localStorage.setItem('rol', usuario.rol);
            localStorage.setItem('roles', JSON.stringify(userData.roles || []));

            this.usuarioActual.next(usuario);

            console.log('Usuario guardado (normalizado):', usuario);
            console.log('Rol principal guardado:', usuario.rol);

            this.redirigirSegunRoles(userData.roles || []);
          }
        })
      );
  }

  registro(datos: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/auth/registro`, datos);
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    localStorage.removeItem('rol');
    this.usuarioActual.next(null);
    this.router.navigate(['/sesion']);
  }

  getRol(): string | null {
    const usuario = this.usuarioActual.value;
    return usuario ? usuario.rol : null;  // el principal
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    return !!token;
  }

  getUsuarioActual(): Usuario | null {
    return this.usuarioActual.value;
  }

  // Método para verificar si el usuario tiene un rol específico
  tieneRol(rolBuscado: string): boolean {
    const usuario = this.usuarioActual.value;
    return usuario ? usuario.rol.toLowerCase() === rolBuscado.toLowerCase() : false;
  }

  // Método para verificar si el usuario tiene uno de varios roles
  tieneAlgunRol(...rolesBuscados: string[]): boolean {
    const usuario = this.usuarioActual.value;
    if (!usuario) return false;
    const rolActual = usuario.rol.toLowerCase();
    return rolesBuscados.some(r => rolActual === r.toLowerCase());
  }

  // Método público para redirigir según rol
  redirigirSegunRoles(roles: string[]): void {
    if (!roles || roles.length === 0) {
      console.warn('No se recibieron roles → quedando en login');
      this.router.navigate(['/sesion']);
      return;
    }

    // Normalizamos todo a minúsculas para evitar problemas de case
    const rolesLower = roles.map(r => r.toLowerCase().trim());

    console.log('Roles normalizados para redirección:', rolesLower);

    if (rolesLower.includes('alumno')) {
      this.router.navigate(['/alumno/inicio']);
    } else if (rolesLower.includes('asesor_academico') || rolesLower.includes('asesor')) {
      this.router.navigate(['/asesor/inicio']).then(success => {
        console.log('Redirección a /asesor/inicio → éxito:', success);
        if (!success) {
          console.error('La redirección falló (posiblemente bloqueada por guard o ruta inválida)');
        }
      });
    } else if (rolesLower.includes('jefe_carrera')) {
      this.router.navigate(['/asesor/inicio']).then(success => {
        console.log('Redirección para JEFE_CARRERA a /asesor/inicio → éxito:', success);
      });
    } else if (rolesLower.includes('admin') || rolesLower.includes('administrador')) {
      this.router.navigate(['/admin/inicio']);
    } else {
      console.warn('Ningún rol reconocido → quedando en /sesion', rolesLower);
      this.router.navigate(['/sesion']);
    }
  }
}
