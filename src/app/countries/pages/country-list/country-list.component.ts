import { Component, OnInit, HostListener, OnDestroy } from '@angular/core';
import { CountryService } from '../../services/country.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LoaderComponent } from '../../../shared/loader/loader.component';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CountryListItem } from '../../../shared/types/country.types';

@Component({
  selector: 'app-country-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LoaderComponent],
  templateUrl: './country-list.component.html',
})
export class CountryListComponent implements OnInit, OnDestroy {
  countries: CountryListItem[] = [];
  loading = true;
  searchTerm = '';
  filter = 'all';
  favorites: string[] = [];

  // Pagination
  currentPage = 1;
  pageSize = 12;
  innerWidth = window.innerWidth;

  private destroy$ = new Subject<void>();

  constructor(private countryService: CountryService) {}

  ngOnInit(): void {
    this.updatePageSize();
    this.loadFavorites();

    this.countryService.getAllCountries().pipe(takeUntil(this.destroy$)).subscribe({
      next: (data) => {
        this.countries = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  // 🔄 Resize
  @HostListener('window:resize')
  onResize() {
    this.innerWidth = window.innerWidth;
    this.updatePageSize();
  }

  private updatePageSize() {
    this.pageSize = this.innerWidth < 640 ? 10 : 12;
  }

  // 🔍 Recherche → reset page
  onSearchChange() {
    this.currentPage = 1;
  }

  // 🎯 Filtres par région
  setFilter(region: string) {
    this.filter = region;
    this.currentPage = 1;
  }

  // 💚 Gestion des favoris
  toggleFavorite(country: any) {
    const index = this.favorites.indexOf(country.cca3);
    if (index > -1) {
      this.favorites.splice(index, 1);
    } else {
      this.favorites.push(country.cca3);
    }
    this.saveFavorites();
  }

  isFavorite(country: any): boolean {
    return this.favorites.includes(country.cca3);
  }

  private loadFavorites() {
    const saved = localStorage.getItem('favoriteCountries');
    if (saved) {
      this.favorites = JSON.parse(saved);
    }
  }

  private saveFavorites() {
    localStorage.setItem('favoriteCountries', JSON.stringify(this.favorites));
  }

  // 🌍 Pays filtrés + paginés
  get filteredCountries() {
    let filtered = this.countries;

    // Filtre par recherche
    if (this.searchTerm) {
      filtered = filtered.filter(c =>
        c.name.common.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    // Filtre par région (avec correspondance exacte)
    if (this.filter !== 'all') {
      filtered = filtered.filter(c => {
        const region = c.region?.toLowerCase();
        const filter = this.filter?.toLowerCase();
        return region === filter;
      });
    }

    return filtered;
  }

  get paginatedCountries() {
    const filtered = this.filteredCountries;
    return filtered.slice(
      (this.currentPage - 1) * this.pageSize,
      this.currentPage * this.pageSize
    );
  }

  get regions(): string[] {
    return [...new Set(this.countries.map(c => c.region))].filter(Boolean);
  }

  // 🗺️ Obtenir les régions disponibles avec leurs noms corrects
  getAvailableRegions(): { key: string; name: string; emoji: string }[] {
    const regionMap: { [key: string]: string } = {
      'africa': '🌍 Afrique',
      'americas': '🌎 Amériques', 
      'asia': '🏮️ Asie',
      'europe': '🏰 Europe',
      'oceania': '🏝️ Océanie'
    };
    
    return this.regions.map(region => ({
      key: region.toLowerCase(),
      name: regionMap[region.toLowerCase()] || region,
      emoji: regionMap[region.toLowerCase()]?.split(' ')[0] || '🌍'
    }));
  }

  totalPages(): number {
    const total = this.filteredCountries.length;
    return Math.ceil(total / this.pageSize);
  }

  // ⭐ Pages visibles (max 5)
  get visiblePages(): number[] {
    const total = this.totalPages();
    const maxVisible = 5;
    const pages: number[] = [];

    let start = Math.max(1, this.currentPage - 2);
    let end = Math.min(total, start + maxVisible - 1);

    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
