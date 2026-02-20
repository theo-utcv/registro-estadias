import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface WelcomeBannerConfig {
  title: string;
  subtitle: string;
  variant: 'admin' | 'asesor' | 'alumno';
}

@Component({
  selector: 'app-welcome-banner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './welcome-banner.component.html',
  styleUrls: ['./welcome-banner.component.css']
})
export class WelcomeBannerComponent {
  @Input() config!: WelcomeBannerConfig;
  @Input() userName: string = '';

  getBannerClasses(): string {
    return `welcome-banner ${this.config.variant}`;
  }
}












