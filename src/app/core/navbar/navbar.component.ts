import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  menuOpen = false;
  innerWidth: number = window.innerWidth;

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  @HostListener('window:resize')
  onResize() {
    this.innerWidth = window.innerWidth;
    if (this.innerWidth >= 768) {
      this.menuOpen = false; // Ferme le menu sur desktop
    }
  }
}
