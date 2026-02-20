import { Routes } from '@angular/router';
import { provideRouter } from '@angular/router';

// Guards por rol
import { alumnoGuard } from './guards/alumno.guard';
import { adminGuard } from './guards/admin.guard';
import { asesorGuard } from './guards/asesor.guard';

// Componentes base de cada rol
import { AlumnoComponent } from './modulos-rol/alumno/alumno.component';
import { AdminComponent } from './modulos-rol/admin/admin.component';
import { AsesorComponent } from './modulos-rol/asesor/asesor.component';
import { SesionComponent } from './auth/inicio-sesion/sesion/sesion.component';
import { RegistroComponent } from './auth/registro/registro/registro.component';

// Importar componentes directamente para evitar problemas de lazy loading
import { InicioComponent as AlumnoInicioComponent } from './modulos-rol/alumno/inicio/inicio.component';
import { EstadiasComponent as AlumnoEstadiasComponent } from './modulos-rol/alumno/estadias/estadias.component';
import { MisEstadiasComponent } from './modulos-rol/alumno/mis-estadias/mis-estadias.component';

import { InicioComponent as AdminInicioComponent } from './modulos-rol/admin/inicio/inicio.component';
import { AlumnosComponent } from './modulos-rol/admin/alumnos/alumnos.component';
import { MaestrosComponent } from './modulos-rol/admin/maestros/maestros.component';
import { RegistrarMaestrosComponent } from './modulos-rol/admin/registrar-maestros/registrar-maestros.component';
import { EstadiasComponent as AdminEstadiasComponent } from './modulos-rol/admin/estadias/estadias.component';

import { InicioComponent as AsesorInicioComponent } from './modulos-rol/asesor/inicio/inicio.component';
import { EstadiasComponent as AsesorEstadiasComponent } from './modulos-rol/asesor/estadias/estadias.component';
import { RevisionesComponent } from './modulos-rol/asesor/revisiones/revisiones.component';
import { EstadisticasComponent } from './modulos-rol/asesor/estadisticas/estadisticas.component';

export const routes: Routes = [
  { path: '', redirectTo: 'sesion', pathMatch: 'full' },
  { path: 'sesion', component: SesionComponent },
  { path: 'registro', component: RegistroComponent },

  // Ruta Alumno y sus subrutas (protegida)
  {
    path: 'alumno',
    component: AlumnoComponent,
    canActivate: [alumnoGuard],
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      {
        path: 'inicio',
        component: AlumnoInicioComponent
      },
      {
        path: 'estadias',
        component: AlumnoEstadiasComponent
      },
      {
        path: 'mis-estadias',
        component: MisEstadiasComponent
      }
    ]
  },

  // Ruta Admin y sus subrutas (protegida)
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      {
        path: 'inicio',
        component: AdminInicioComponent
      },
      {
        path: 'alumnos',
        component: AlumnosComponent
      },
      {
        path: 'maestros',
        component: MaestrosComponent
      },
      {
        path: 'registrar-maestros',
        component: RegistrarMaestrosComponent
      },
      {
        path: 'estadias',
        component: AdminEstadiasComponent
      }
    ]
  },

  // Ruta Asesor (protegida)
  {
    path: 'asesor',
    component: AsesorComponent,
    canActivate: [asesorGuard],
    children: [
      {
        path: '',
        redirectTo: 'inicio',
        pathMatch: 'full'
      },
      {
        path: 'inicio',
        component: AsesorInicioComponent
      },
      {
        path: 'estadias',
        component: AsesorEstadiasComponent
      },
      {
        path: 'revisiones',
        component: RevisionesComponent
      },
      {
        path: 'estadisticas',
        component: EstadisticasComponent
      }
    ]
  }
];
