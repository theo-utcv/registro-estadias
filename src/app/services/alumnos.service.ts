import { Injectable } from '@angular/core';
import { ALUMNOS } from '../data/alumnos';

@Injectable({
  providedIn: 'root'
})
export class AlumnosService {
  getAlumnos() {
    return ALUMNOS;
  }
}
