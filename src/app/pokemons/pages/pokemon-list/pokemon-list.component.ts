import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

import { PokemonService } from '../../services/pokemon.service';
import { LoaderComponent } from '../../../shared/loader/loader.component';

@Component({
  selector: 'app-pokemon-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LoaderComponent],
  templateUrl: './pokemon-list.component.html',
})
export class PokemonListComponent implements OnInit, OnDestroy {
  pokemons: any[] = [];
  loading = true;
  searchTerm = '';

  favorites: string[] = [];
  private search$ = new Subject<string>();
  private destroy$ = new Subject<void>();

  cardDetails: Record<string, { types: string[] }> = {};

  types: string[] = [];
  typesLoading = true;
  selectedType = 'all';
  sortOption: 'id-asc' | 'id-desc' | 'name-asc' | 'name-desc' = 'id-asc';

  // Pagination
  currentPage = 1;
  pageSize = 12;
  innerWidth = window.innerWidth;

  apiTotal = 0;

  constructor(private pokemonService: PokemonService) {}

  ngOnInit(): void {
    this.updatePageSize();

    this.loadFavorites();
    this.search$
      .pipe(debounceTime(250), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.currentPage = 1;

        // En mode "Tous" on recharge via API (pagination), sinon filtrage local.
        if (this.selectedType === 'all') {
          this.loadPokemons();
        } else {
          this.loadCardDetailsForCurrentPage();
        }
      });

    this.loadTypes();
    this.loadPokemons();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadTypes(): void {
    this.typesLoading = true;
    this.pokemonService.getTypes().pipe(takeUntil(this.destroy$)).subscribe({
      next: (types) => {
        this.types = types;
        this.typesLoading = false;
      },
      error: () => {
        this.typesLoading = false;
      },
    });
  }

  private loadPokemons(): void {
    this.loading = true;

    const term = this.searchTerm.trim().toLowerCase();

    // Mode 1: Tous les types + pas de recherche => pagination côté API
    if (this.selectedType === 'all' && !term) {
      const offset = (this.currentPage - 1) * this.pageSize;
      this.pokemonService
        .getPokemonPage(this.pageSize, offset)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            this.apiTotal = response?.count ?? 0;
            this.pokemons = response?.results ?? [];
            this.loading = false;
            this.loadCardDetailsForCurrentPage();
          },
          error: () => {
            this.loading = false;
          },
        });
      return;
    }

    // Mode 2: Tous + recherche => recherche exacte via API
    if (this.selectedType === 'all' && term) {
      this.apiTotal = 0;
      this.pokemonService
        .getPokemonByName(term)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (data) => {
            const id = data?.id;
            const image = id
              ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
              : undefined;
            this.pokemons = [
              {
                name: data?.name,
                id,
                image,
                url: `https://pokeapi.co/api/v2/pokemon/${id}/`,
              },
            ].filter((p) => !!p.name);
            this.loading = false;
            this.currentPage = 1;
            this.loadCardDetailsForCurrentPage();
          },
          error: () => {
            this.pokemons = [];
            this.loading = false;
          },
        });
      return;
    }

    // Mode 3: Filtre par type => on charge la liste du type (pagination côté client)
    this.apiTotal = 0;

    this.pokemonService
      .getPokemonsByType(this.selectedType)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
      next: (response) => {
        this.pokemons = response.results;
        this.loading = false;
        this.currentPage = 1;
        this.loadCardDetailsForCurrentPage();
      },
      error: () => {
        this.loading = false;
      },
      });
  }

  // 📱 Responsive
  @HostListener('window:resize')
  onResize() {
    this.innerWidth = window.innerWidth;
    this.updatePageSize();
  }

  private updatePageSize() {
    this.pageSize = this.innerWidth < 640 ? 10 : 12;
  }

  // 🔍 Recherche
  onSearchChange() {
    this.search$.next(this.searchTerm.trim().toLowerCase());
  }

  onTypeChange() {
    this.currentPage = 1;
    this.loadPokemons();
  }

  onSortChange() {
    this.currentPage = 1;
    this.loadCardDetailsForCurrentPage();
  }

  toggleFavorite(pokemonName: string): void {
    const name = String(pokemonName ?? '');
    if (!name) return;

    const idx = this.favorites.indexOf(name);
    if (idx >= 0) {
      this.favorites.splice(idx, 1);
    } else {
      this.favorites.push(name);
    }
    this.saveFavorites();
  }

  isFavorite(pokemonName: string): boolean {
    return this.favorites.includes(String(pokemonName ?? ''));
  }

  getPokemonTypes(pokemonName: string): string[] {
    return this.cardDetails[String(pokemonName ?? '')]?.types ?? [];
  }

  private loadFavorites(): void {
    const saved = localStorage.getItem('favoritePokemons');
    if (saved) {
      this.favorites = JSON.parse(saved);
    }
  }

  private saveFavorites(): void {
    localStorage.setItem('favoritePokemons', JSON.stringify(this.favorites));
  }

  private loadCardDetailsForCurrentPage(): void {
    const list = this.getFilteredSortedList();
    const slice = list.slice(
      (this.currentPage - 1) * this.pageSize,
      this.currentPage * this.pageSize
    );

    slice.forEach((p) => {
      const name = String(p?.name ?? '');
      if (!name || this.cardDetails[name]) return;

      this.pokemonService
        .getPokemonByName(name)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (data) => {
            const types = (data?.types ?? [])
              .map((t: any) => t?.type?.name)
              .filter(Boolean);
            this.cardDetails[name] = { types };
          },
        });
    });
  }

  resetFilters() {
    this.searchTerm = '';
    this.sortOption = 'id-asc';

    if (this.selectedType !== 'all') {
      this.selectedType = 'all';
      this.currentPage = 1;
    }

    this.apiTotal = 0;
    this.currentPage = 1;
    this.loadPokemons();
  }

  get displayTotal(): number {
    if (this.selectedType === 'all' && !this.searchTerm.trim()) {
      return this.apiTotal;
    }
    return this.getFilteredSortedList().length;
  }

  get displayStart(): number {
    return this.displayTotal > 0 ? (this.currentPage - 1) * this.pageSize + 1 : 0;
  }

  get displayEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.displayTotal);
  }

  getFilteredSortedList(): any[] {
    const term = this.searchTerm.trim().toLowerCase();
    const filtered = term
      ? this.pokemons.filter((p) => (p?.name ?? '').toLowerCase().includes(term))
      : [...this.pokemons];

    const sorted = filtered.sort((a, b) => {
      const aId = Number(a?.id ?? 0);
      const bId = Number(b?.id ?? 0);
      const aName = String(a?.name ?? '');
      const bName = String(b?.name ?? '');

      switch (this.sortOption) {
        case 'name-asc':
          return aName.localeCompare(bName);
        case 'name-desc':
          return bName.localeCompare(aName);
        case 'id-desc':
          return bId - aId;
        case 'id-asc':
        default:
          return aId - bId;
      }
    });

    return sorted;
  }

  // 🧩 Pokémons filtrés + paginés
  get filteredPokemons() {
    const list = this.getFilteredSortedList();
    return list.slice(
      (this.currentPage - 1) * this.pageSize,
      this.currentPage * this.pageSize
    );
  }

  // 📄 Pagination
  totalPages(): number {
    if (this.selectedType === 'all' && !this.searchTerm.trim()) {
      return Math.ceil((this.apiTotal || 0) / this.pageSize);
    }

    const total = this.getFilteredSortedList().length;
    return Math.ceil(total / this.pageSize);
  }

  // 🔢 Pages visibles (max 5)
  get visiblePages(): number[] {
    const total = this.totalPages();
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(total, start + 4);

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  onImageError(event: Event) {
    const img = event.target as HTMLImageElement | null;
    if (img) {
      img.src =
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png';
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (this.selectedType === 'all' && !this.searchTerm.trim()) {
        this.loadPokemons();
      } else {
        this.loadCardDetailsForCurrentPage();
      }
    }
  }
}
