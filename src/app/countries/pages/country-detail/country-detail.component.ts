import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';

import { LucideAngularModule } from 'lucide-angular';

import { CountryService } from '../../services/country.service';
import { WeatherService } from '../../services/weather.service';
import { LoaderComponent } from '../../../shared/loader/loader.component';

@Component({
  selector: 'app-country-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    HttpClientModule,
    LoaderComponent,
    LucideAngularModule // Toutes les icônes disponibles
  ],
  templateUrl: './country-detail.component.html',
})
export class CountryDetailComponent implements OnInit {
  country: any = null;
  weather: any = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private countryService: CountryService,
    private weatherService: WeatherService
  ) {}

  ngOnInit(): void {
    const code = this.route.snapshot.paramMap.get('code');
    if (!code) {
      this.loading = false;
      return;
    }

    this.countryService.getCountryByCode(code).subscribe({
      next: (data) => {
        this.country = Array.isArray(data) ? data[0] : data;

        // Charger météo si lat/lng présents
        const [lat, lon] = this.country?.latlng ?? [];
        if (lat != null && lon != null) {
          this.weatherService.getWeather(lat, lon).subscribe({
            next: (w) => (this.weather = w),
            error: (err) => console.error('Erreur météo', err),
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

  // Getter pour coordonnées arrondies à 3 chiffres après la virgule
  get coordinates(): string {
    if (!this.country?.latlng) return 'N/A';
    const [lat, lon] = this.country.latlng;
    const latRounded = lat.toFixed(3);
    const lonRounded = lon.toFixed(3);
    return `${latRounded}, ${lonRounded}`;
  }
}
