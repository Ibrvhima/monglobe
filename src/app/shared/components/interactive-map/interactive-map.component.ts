import { Component, Input, OnInit, AfterViewInit, OnDestroy, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

declare global {
  interface Window {
    L: any;
  }
}

@Component({
  selector: 'app-interactive-map',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './interactive-map.component.html',
  styleUrls: ['./interactive-map.component.css']
})
export class InteractiveMapComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  @Input() latitude: number = 0;
  @Input() longitude: number = 0;
  @Input() countryName: string = '';
  @Input() zoom: number = 6;

  map: any = null;
  private marker: any = null;
  private isLeafletLoaded: boolean = false;

  constructor() {}

  ngOnInit(): void {
    this.loadLeaflet();
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Recharger la carte si les coordonnées changent
    if ((changes['latitude'] || changes['longitude']) && this.isLeafletLoaded) {
      setTimeout(() => {
        this.initializeMap();
      }, 100);
    }
  }

  ngAfterViewInit(): void {
    if (window.L) {
      this.initializeMap();
    }
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  private loadLeaflet(): void {
    if (!window.L) {
      // Charger Leaflet CSS
      const leafletCSS = document.createElement('link');
      leafletCSS.rel = 'stylesheet';
      leafletCSS.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(leafletCSS);

      // Charger Leaflet JS
      const leafletJS = document.createElement('script');
      leafletJS.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      leafletJS.onload = () => {
        this.isLeafletLoaded = true;
        setTimeout(() => {
          this.initializeMap();
        }, 200);
      };
      document.head.appendChild(leafletJS);
    } else {
      this.isLeafletLoaded = true;
      setTimeout(() => {
        this.initializeMap();
      }, 200);
    }
  }

  private initializeMap(): void {
    console.log('Initialisation de la carte...', {
      latitude: this.latitude,
      longitude: this.longitude,
      countryName: this.countryName,
      hasLeaflet: !!window.L
    });

    if (!window.L) {
      console.error('Leaflet n\'est pas chargé');
      return;
    }

    if (!this.latitude || !this.longitude || this.latitude === 0 || this.longitude === 0) {
      console.warn('Coordonnées invalides:', this.latitude, this.longitude);
      return;
    }

    // Nettoyer la carte existante
    if (this.map) {
      this.map.remove();
      this.map = null;
    }

    try {
      // Initialiser la carte
      this.map = window.L.map('map', {
        center: [this.latitude, this.longitude],
        zoom: this.zoom,
        zoomControl: true
      });

      console.log('Carte initialisée avec succès');

      // Ajouter la couche de tuiles OpenStreetMap
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(this.map);

      // Ajouter un marqueur personnalisé
      const customIcon = window.L.divIcon({
        html: `
          <div style="
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            width: 40px;
            height: 40px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 3px solid white;
            box-shadow: 0 4px 6px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <div style="
              transform: rotate(45deg);
              color: white;
              font-size: 16px;
              font-weight: bold;
            ">📍</div>
          </div>
        `,
        className: 'custom-marker',
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -40]
      });

      // Ajouter le marqueur
      this.marker = window.L.marker([this.latitude, this.longitude], { icon: customIcon })
        .addTo(this.map)
        .bindPopup(`
          <div style="text-align: center; padding: 8px;">
            <strong style="color: #4a5568; font-size: 14px;">${this.countryName}</strong><br>
            <span style="color: #718096; font-size: 12px;">
              📍 ${this.latitude.toFixed(3)}°, ${this.longitude.toFixed(3)}°
            </span>
          </div>
        `)
        .openPopup();

      // Ajouter un cercle pour la zone
      window.L.circle([this.latitude, this.longitude], {
        color: '#667eea',
        fillColor: '#667eea',
        fillOpacity: 0.1,
        radius: 50000 // 50km
      }).addTo(this.map);

      console.log('Marqueur et cercle ajoutés avec succès');

    } catch (error) {
      console.error('Erreur lors de l\'initialisation de la carte:', error);
    }
  }

  // Méthode pour recentrer la carte
  public recenterMap(): void {
    if (this.map) {
      this.map.setView([this.latitude, this.longitude], this.zoom);
    }
  }

  // Méthode pour changer le zoom
  public setZoom(level: number): void {
    if (this.map) {
      this.map.setZoom(level);
    }
  }
}
