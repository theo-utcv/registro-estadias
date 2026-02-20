import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // ===== AUTENTICACIÓN =====
  login(correo: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, { correo, password });
  }

  registro(datos: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, datos);
  }

  obtenerCarreras(): Observable<{ success: boolean; message: string; data: any[] }> {
  return this.http.get<{ success: boolean; message: string; data: any[] }>(`${this.apiUrl}/carreras`);
}

  // ===== USUARIOS =====
  obtenerPerfil(): Observable<any> {
    return this.http.get(`${this.apiUrl}/auth/me`);
  }

  actualizarPerfil(datos: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/profile`, datos);
  }

  cambiarContrasena(datos: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/change-password`, datos);
  }

  obtenerNotificaciones(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/users/notifications`);
  }

  marcarNotificacionLeida(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/notifications/${id}/read`, {});
  }

  // ===== ESTADÍAS =====
  
  // Obtener estadías del alumno
  obtenerMisEstadias(): Observable<any> {
    return this.http.get(`${this.apiUrl}/estadias/mis-estadias`);
  }

  // Obtener estadías asignadas al asesor
  obtenerEstadiasAsesor(): Observable<any> {
    return this.http.get(`${this.apiUrl}/estadias/asesor/estadias`);
  }

  // Obtener estadías para revisión del asesor
  obtenerRevisionesAsesor(): Observable<any> {
    return this.http.get(`${this.apiUrl}/estadias/asesor/revisiones`);
  }

  // Obtener todas las estadías para admin
  obtenerEstadiasAdmin(): Observable<any> {
    return this.http.get(`${this.apiUrl}/estadias/admin/estadias`);
  }

  // Crear nueva estadía (estado: borrador)
  crearEstadia(estadiaData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/estadias`, estadiaData);
  }

  // Enviar estadía para revisión
  enviarEstadia(estadiaId: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/estadias/${estadiaId}/enviar`, {});
  }

  // Asesor aprueba estadía
  aprobarEstadiaAsesor(estadiaId: number, comentarios: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/estadias/${estadiaId}/aprobar-asesor`, { comentarios });
  }

  // Asesor rechaza estadía
  rechazarEstadiaAsesor(estadiaId: number, observaciones: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/estadias/${estadiaId}/rechazar-asesor`, { observaciones_rechazo: observaciones });
  }

  // Método genérico para revisar estadía (aprobada o rechazada)
  revisarEstadia(estadiaId: number, decision: string, comentarios: string): Observable<any> {
    if (decision === 'aprobado') {
      return this.aprobarEstadiaAsesor(estadiaId, comentarios);
    } else {
      return this.rechazarEstadiaAsesor(estadiaId, comentarios);
    }
  }

  // Admin aprueba estadía final
  aprobarEstadiaAdmin(estadiaId: number, comentarios: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/estadias/${estadiaId}/aprobar-admin`, { comentarios_admin: comentarios });
  }

  // Obtener historial de estados de una estadía
  obtenerHistorialEstadia(estadiaId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/estadias/${estadiaId}/historial`);
  }

  // Obtener asesores por carrera para el formulario de registro
  obtenerAsesoresPorCarrera(carreraId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/estadias/asesores-por-carrera/${carreraId}`);
  }

  // Obtener estadías del alumno logueado
  obtenerEstadiasDelAlumno(alumnoId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/estadias/alumno/${alumnoId}`);
  }

  // ===== ADMIN =====
  obtenerUsuarios(pagina: number = 1, limite: number = 10): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/users?pagina=${pagina}&limite=${limite}`);
  }

  // Obtener solo alumnos (estudiantes)
  obtenerAlumnos(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/admin/users?rol=alumno`).pipe(
      map(response => response.usuarios || [])
    );
  }

  // Obtener solo maestros (asesores)
  obtenerMaestros(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/admin/users?rol=asesor`).pipe(
      map(response => response.usuarios || [])
    );
  }

  crearUsuario(datos: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/users`, datos);
  }

  actualizarUsuario(id: number, datos: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/users/${id}`, datos);
  }

  eliminarUsuario(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/users/${id}`);
  }

  obtenerTodasEstadias(pagina: number = 1, limite: number = 10): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/estadias?pagina=${pagina}&limite=${limite}`);
  }

  obtenerDashboard(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/dashboard`);
  }

  obtenerReportes(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/reportes`);
  }

  // ===== ASESOR =====
  obtenerEstadiasAsignadas(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/estadias/asesor/estadias`);
  }

  obtenerEstadisticasAsesor(): Observable<any> {
    return this.http.get(`${this.apiUrl}/estadias/asesor/estadisticas`);
  }
}
