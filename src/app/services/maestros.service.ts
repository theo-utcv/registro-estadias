import { Injectable } from '@angular/core';
import { MAESTROS } from '../data/maestros';

@Injectable({
  providedIn: 'root'
})
export class MaestrosService {
  getMaestros() {
    return MAESTROS;
  }
}
