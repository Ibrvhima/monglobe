import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { PokemonService } from '../../services/pokemon.service';
import { LoaderComponent } from '../../../shared/loader/loader.component';

@Component({
  selector: 'app-pokemon-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LoaderComponent],
  templateUrl: './pokemon-list.component.html',
})
export class PokemonListComponent implements OnInit {
  pokemons: any[] = [];
  loading = true;
  searchTerm = '';

  // Pagination
  currentPage = 1;
  pageSize = 12;
  innerWidth = window.innerWidth;

  constructor(private pokemonService: PokemonService) {}

  ngOnInit(): void {
    this.updatePageSize();

    this.pokemonService.getAllPokemons().subscribe({
      next: (response) => {
        // 🔥 IMPORTANT : response.results
        this.pokemons = response.results;
        this.loading = false;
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
    this.currentPage = 1;
  }

  // 🧩 Pokémons filtrés + paginés
  get filteredPokemons() {
    const filtered = this.pokemons.filter((p) =>
      p.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    );

    return filtered.slice(
      (this.currentPage - 1) * this.pageSize,
      this.currentPage * this.pageSize
    );
  }

  // 📄 Pagination
  totalPages(): number {
    const total = this.pokemons.filter((p) =>
      p.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    ).length;

    return Math.ceil(total / this.pageSize);
  }

  // 🔢 Pages visibles (max 5)
  get visiblePages(): number[] {
    const total = this.totalPages();
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(total, start + 4);

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
