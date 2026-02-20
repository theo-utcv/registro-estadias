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

export const jefeGuard: CanActivateFn = () => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  const token = localStorage.getItem('token');
  const rolGuardado = localStorage.getItem('rol');
  const router = inject(Router);

  console.log('🛡️ JefeGuard - Token existe:', !!token);
  console.log('🛡️ JefeGuard - Rol guardado:', rolGuardado);
  console.log('🛡️ JefeGuard - Token expirado?', tokenExpirado(token || ''));

  if (!token || tokenExpirado(token)) {
    console.warn('🛡️ JefeGuard: Token inválido/expirado');
    localStorage.removeItem('token');
    localStorage.removeItem('rol');
    router.navigate(['/sesion']);
    return false;
  }

  const rol = (rolGuardado || '').toUpperCase().trim();

  // Acepta tu rol real de jefe
  if (rol === 'JEFE_CARRERA' || rol.includes('JEFE')) {
    console.log('🛡️ JefeGuard: Acceso PERMITIDO para rol jefe de carrera');
    return true;
  }

  console.warn('🛡️ JefeGuard: Rol NO permitido:', rol);
  localStorage.removeItem('token');
  localStorage.removeItem('rol');
  router.navigate(['/sesion']);
  return false;
};