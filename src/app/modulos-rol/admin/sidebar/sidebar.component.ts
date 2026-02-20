import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';  // Importa AuthService

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit {
  isCollapsed = false;
  activeItem = 'inicio';

  menuItems = [
    { title: 'Inicio', id: 'inicio', route: '/admin/inicio', icon: 'home' },
    { title: 'Alumnos', id: 'alumno', route: '/admin/alumnos', icon: 'student' },
    { title: 'Maestros', id: 'maestros', route: '/admin/maestros', icon: 'teacher' },
    { title: 'Registrar Maestros', id: 'registrar-maestros', route: '/admin/registrar-maestros', icon: 'add-user' },
    { title: 'Estadias', id: 'estadias', route: '/admin/estadias', icon: 'list' }
  ];

  constructor(private router: Router, public authService: AuthService) {}

  ngOnInit() {
    this.setActiveItemFromRoute();
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }

  navigateTo(route: string, itemId: string) {
    this.activeItem = itemId;
    this.router.navigate([route]);
  }

  logout() {
    this.authService.logout();  // Llama logout del servicio
  }

  private setActiveItemFromRoute() {
    const currentUrl = this.router.url;
    const activeMenuItem = this.menuItems.find(item => currentUrl.includes(item.id));
    if (activeMenuItem) {
      this.activeItem = activeMenuItem.id;
    }
  }

  // Métodos para clases e iconos siguen igual
  getSidebarClasses(): string {
    return this.isCollapsed ? 'sidebar collapsed' : 'sidebar expanded';
  }

  getHeaderClasses(): string {
    return this.isCollapsed ? 'sidebar-header collapsed' : 'sidebar-header expanded';
  }

  getContentClasses(): string {
    return this.isCollapsed ? 'sidebar-content collapsed' : 'sidebar-content expanded';
  }

  getFooterClasses(): string {
    return this.isCollapsed ? 'sidebar-footer collapsed' : 'sidebar-footer expanded';
  }

  getMenuItemClasses(itemId: string): string {
    const isActive = this.activeItem === itemId;
    const baseClasses = 'menu-item';
    const stateClasses = this.isCollapsed ? 'collapsed' : 'expanded';
    const activeClasses = isActive ? 'active' : '';
    return `${baseClasses} ${stateClasses} ${activeClasses}`.trim();
  }

  getLogoutButtonClasses(): string {
    return this.isCollapsed ? 'logout-button collapsed' : 'logout-button expanded';
  }

  getIconPath(iconType: string): string {
    const icons = {
      home: 'm3 12 2-2m0 0 7-7 7 7M5 10v10a1 1 0 0 0 1 1h3m0 0a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1m-6 0h6',
      list: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z M14 2v4a2 2 0 0 0 2 2h4 M10 9H8 M16 13H8 M16 17H8',
      user: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
      logout: 'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1',
      menu: 'M4 6h16M4 12h16M4 18h16',
      student:'M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z M22 10v6 M6 12.5V16a6 3 0 0 0 12 0v-3.5',
      teacher:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M16 3.128a4 4 0 0 1 0 7.744 M22 21v-2a4 4 0 0 0-3-3.87 M9 3a4 4 0 1 1 0 8a4 4 0 0 1 0-8',
      'add-user':'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M12 3v6m0 0l3-3m-3 3l-3-3 M12 15v6',
      boos:'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z'
    };
    return icons[iconType as keyof typeof icons] || '';
  }

}
