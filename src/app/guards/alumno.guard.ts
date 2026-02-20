/*

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

function tokenExpirado(token: string): boolean {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const ahora = Math.floor(Date.now() / 1000);
        return payload.exp < ahora;
    } catch {
        return true;
    }
}

export const alumnoGuard: CanActivateFn = () => {
    // Verificar que localStorage esté disponible (solo en el navegador)
    if (typeof window === 'undefined' || !window.localStorage) {
        return false;
    }

    const token = localStorage.getItem('token');
    const rol = localStorage.getItem('rol');
    const router = inject(Router);

    if (token && rol === 'alumno' && !tokenExpirado(token)) {
        return true;
    } else {
        localStorage.removeItem('token');
        localStorage.removeItem('rol');
        router.navigate(['/sesion']);
        return false;
    }
};

*/

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const alumnoGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const usuario = authService.getUsuarioActual();

  console.log('🛡️ AlumnoGuard - usuario:', usuario);

  if (!usuario) {
    router.navigate(['/sesion']);
    return false;
  }

  if (usuario.rol.toUpperCase() === 'ALUMNO') {
    return true;
  }

  router.navigate(['/sesion']);
  return false;
};
