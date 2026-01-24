import { Component, OnInit, AfterViewInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Globe, Sparkles, Map, Zap, ChevronDown, Globe2, Star, ArrowRight } from 'lucide-angular';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterModule], // ← IMPORTANT pour routerLink
  templateUrl: './home.component.html',
})
export class HeroComponent implements OnInit, AfterViewInit {
  
  // Icônes Lucide
  icons = {
    globe: Globe,
    sparkles: Sparkles,
    map: Map,
    zap: Zap,
    chevronDown: ChevronDown,
    globe2: Globe2,
    dragon: Star,
    arrowRight: ArrowRight
  };

  ngOnInit() {
    // Animation smooth scroll pour les liens d'ancrage
    this.setupSmoothScroll();
  }

  ngAfterViewInit() {
    // Initialiser les icônes Lucide après le rendu
    this.initializeIcons();
  }

  private setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e: Event) => {
        e.preventDefault();
        const target = document.querySelector((e.currentTarget as HTMLAnchorElement).getAttribute('href')!);
        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    });
  }

  private initializeIcons() {
    // Les icônes Lucide seront automatiquement initialisées par le framework
    // avec les attributs data-lucide dans le template
  }
}
