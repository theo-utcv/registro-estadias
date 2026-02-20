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

export const asesorGuard: CanActivateFn = () => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  const token = localStorage.getItem('token');
  const rolGuardado = localStorage.getItem('rol');
  const router = inject(Router);

  console.log('🛡️ AsesorGuard - Token:', token ? 'existe' : 'no existe');
  console.log('🛡️ AsesorGuard - Rol guardado:', rolGuardado);

  if (!token || tokenExpirado(token)) {
    console.warn('🛡️ AsesorGuard: Token inválido/expirado');
    localStorage.removeItem('token');
    localStorage.removeItem('rol');
    router.navigate(['/sesion']);
    return false;
  }

  const rol = (rolGuardado || '').toUpperCase().trim();

  // Permite tanto asesores como jefes de carrera
  if (rol === 'ASESOR_ACADEMICO' || rol.includes('ASESOR') ||
      rol === 'JEFE_CARRERA' || rol.includes('JEFE')) {
    console.log('🛡️ AsesorGuard: Acceso PERMITIDO para rol:', rol);
    return true;
  }

  console.warn('🛡️ AsesorGuard: Rol NO permitido:', rol);
  localStorage.removeItem('token');
  localStorage.removeItem('rol');
  router.navigate(['/sesion']);
  return false;
};