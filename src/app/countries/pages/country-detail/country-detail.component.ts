import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';

import { LucideAngularModule } from 'lucide-angular';

import { CountryService } from '../../services/country.service';
import { WeatherService } from '../../services/weather.service';
import { LoaderComponent } from '../../../shared/loader/loader.component';
import { InteractiveMapComponent } from '../../../shared/components/interactive-map/interactive-map.component';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CountryDetail } from '../../../shared/types/country.types';

@Component({
  selector: 'app-country-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    LoaderComponent,
    LucideAngularModule, // Toutes les icônes disponibles
    InteractiveMapComponent
  ],
  templateUrl: './country-detail.component.html',
})
export class CountryDetailComponent implements OnInit, OnDestroy {
  country: CountryDetail | null = null;
  weather: any = null;
  weatherError: string | null = null;
  loading = true;
  favorites: string[] = [];

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private countryService: CountryService,
    private weatherService: WeatherService
  ) {}

  ngOnInit(): void {
    this.loadFavorites();
    
    const code = this.route.snapshot.paramMap.get('code');
    if (!code) {
      this.loading = false;
      return;
    }

    this.countryService.getCountryByCode(code).pipe(takeUntil(this.destroy$)).subscribe({
      next: (data) => {
        this.country = Array.isArray(data) ? data[0] : data;

        // Charger météo si lat/lng présents
        const [lat, lon] = this.country?.latlng ?? [];
        if (lat != null && lon != null) {
          this.weatherService.getWeather(lat, lon).pipe(takeUntil(this.destroy$)).subscribe({
            next: (w) => (this.weather = w),
            error: (err) => {
              this.weatherError = err.message || 'Erreur météo';
              console.error('Erreur météo', err);
            },
          });
        }

        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement pays', err);
        this.loading = false;
      },
    });
  }

  // Getter pour capital
  get capital(): string {
    return this.country?.capital?.[0] ?? 'N/A';
  }

  // Calcul de la densité de population
  getDensity(): number {
    if (!this.country?.population || !this.country?.area) return 0;
    return Math.round(this.country.population / this.country.area);
  }

  // Récupérer les langues du pays
  getLanguages(): string {
    if (!this.country?.languages) return 'N/A';
    const languages = Object.values(this.country.languages);
    return languages.slice(0, 3).join(', ') + (languages.length > 3 ? '...' : '');
  }

  // Gestion des favoris
  toggleFavorite(): void {
    const countryId = this.country?.cca3;
    if (!countryId) return;

    const index = this.favorites.indexOf(countryId);
    if (index > -1) {
      this.favorites.splice(index, 1);
    } else {
      this.favorites.push(countryId);
    }
    this.saveFavorites();
  }

  isFavorite(): boolean {
    const countryId = this.country?.cca3;
    return countryId ? this.favorites.includes(countryId) : false;
  }

  private loadFavorites(): void {
    const saved = localStorage.getItem('favoriteCountries');
    if (saved) {
      this.favorites = JSON.parse(saved);
    }
  }

  private saveFavorites(): void {
    localStorage.setItem('favoriteCountries', JSON.stringify(this.favorites));
  }

  // Getter pour coordonnées arrondies à 3 chiffres après la virgule
  get coordinates(): string {
    if (!this.country?.latlng) return 'N/A';
    const [lat, lon] = this.country.latlng;
    const latRounded = lat.toFixed(3);
    const lonRounded = lon.toFixed(3);
    return `${latRounded}, ${lonRounded}`;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
