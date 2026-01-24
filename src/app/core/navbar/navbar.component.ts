import { Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Globe, Sun, Moon, Menu, X, Home, Globe2, Zap } from 'lucide-angular';
import { AuthService } from '../../auth/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent implements OnInit, OnDestroy {
  menuOpen = false;
  isScrolled = false;
  isDark = false;
  innerWidth: number = window.innerWidth;

  // Icônes Lucide
  icons = {
    globe: Globe,
    sun: Sun,
    moon: Moon,
    menu: Menu,
    x: X,
    home: Home,
    globe2: Globe2,
    zap: Zap
  };

  private scrollListener?: () => void;

  constructor(public authService: AuthService) {}

  ngOnInit(): void {
    this.initializeTheme();
    this.scrollListener = this.onScroll.bind(this);
    window.addEventListener('scroll', this.scrollListener);
  }

  get currentUser() {
    return this.authService.currentUser();
  }

  get isAdmin() {
    return this.authService.isAdmin();
  }

  logout(): void {
    this.authService.logout();
  }

  resetPassword(): void {
    const user = this.authService.currentUser();
    if (user?.username) {
      this.authService.resetPassword(user.username);
    }
  }

  ngOnDestroy() {
    // Nettoyer les listeners
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener);
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.innerWidth = window.innerWidth;
    if (this.innerWidth >= 768) {
      this.menuOpen = false; // Ferme le menu sur desktop
    }
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  toggleTheme() {
    this.isDark = !this.isDark;
    this.updateTheme();
  }

  private initializeTheme() {
    // Vérifier les préférences sauvegardées
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme) {
      this.isDark = savedTheme === 'dark';
    } else {
      // Utiliser les préférences système par défaut
      this.isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    
    this.updateTheme();
  }

  private updateTheme() {
    const html = document.documentElement;
    
    if (this.isDark) {
      html.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      html.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }

  private onScroll() {
    this.isScrolled = window.scrollY > 20;
  }
}
