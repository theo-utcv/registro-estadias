import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-sidebar-asesor',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarAsesorComponent implements OnInit {
  @Output() sidebarToggle = new EventEmitter<boolean>();
  
  isCollapsed = false;
  activeItem = 'inicio';

  menuItems = [
    { title: 'Inicio', id: 'inicio', route: '/asesor/inicio', icon: 'home' },
    { title: 'Estadías Asignadas', id: 'estadias', route: '/asesor/estadias', icon: 'list' },
    { title: 'Revisiones', id: 'revisiones', route: '/asesor/revisiones', icon: 'check' }
  ];

  constructor(public authService: AuthService, private router: Router) {}

  ngOnInit() {
    this.setActiveItemFromRoute();
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
    this.sidebarToggle.emit(!this.isCollapsed); // Emitir el estado expandido
  }

  navigateTo(route: string, itemId: string) {
    this.activeItem = itemId;
    this.router.navigate([route]);
  }

  logout(): void {
    this.authService.logout();
  }

  private setActiveItemFromRoute() {
    const currentUrl = this.router.url;
    const activeMenuItem = this.menuItems.find(item => currentUrl.includes(item.id));
    if (activeMenuItem) {
      this.activeItem = activeMenuItem.id;
    }
  }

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
      list: 'M4 6h16M4 10h16M4 14h16M4 18h16',
      check: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
      user: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
      logout: 'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1',
      menu: 'M4 6h16M4 12h16M4 18h16'
    };
    return icons[iconType as keyof typeof icons] || '';
  }
} 