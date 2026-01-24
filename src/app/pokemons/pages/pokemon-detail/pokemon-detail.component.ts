import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PokemonService } from '../../services/pokemon.service';
import { CommonModule } from '@angular/common';
import { LoaderComponent } from '../../../shared/loader/loader.component';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pokemon-detail',
  standalone: true,
  imports: [CommonModule, LoaderComponent, RouterLink],
  templateUrl: './pokemon-detail.component.html',
})
export class PokemonDetailComponent implements OnInit {
  pokemon: any = null;
  statsLoaded = false; // loader pour les stats et abilities
  loading = true;

  favorites: string[] = [];

  readonly typeClassMap: Record<string, string> = {
    normal: 'bg-gray-500',
    fire: 'bg-red-500',
    water: 'bg-blue-500',
    electric: 'bg-yellow-400 text-gray-900',
    grass: 'bg-green-500',
    ice: 'bg-cyan-400',
    fighting: 'bg-orange-600',
    poison: 'bg-purple-500',
    ground: 'bg-amber-700',
    flying: 'bg-indigo-400',
    psychic: 'bg-pink-500',
    bug: 'bg-lime-600',
    rock: 'bg-stone-600',
    ghost: 'bg-violet-700',
    dragon: 'bg-indigo-700',
    dark: 'bg-slate-700',
    steel: 'bg-zinc-500',
    fairy: 'bg-fuchsia-400 text-gray-900',
  };

  constructor(
    private route: ActivatedRoute,
    private pokemonService: PokemonService
  ) {}

  toggleFavorite(): void {
    const name = this.pokemon?.name as string | undefined;
    if (!name) return;

    const idx = this.favorites.indexOf(name);
    if (idx >= 0) {
      this.favorites.splice(idx, 1);
    } else {
      this.favorites.push(name);
    }
    this.saveFavorites();
  }

  isFavorite(): boolean {
    const name = this.pokemon?.name as string | undefined;
    return name ? this.favorites.includes(name) : false;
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

  getTypeClass(typeName: string): string {
    return this.typeClassMap[typeName] ?? 'bg-gray-400';
  }

  getStatPercent(value: number): number {
    const max = 200;
    const pct = Math.round((Math.min(value, max) / max) * 100);
    return Math.max(0, Math.min(100, pct));
  }

  getStatBarClass(value: number): string {
    if (value >= 120) return 'bg-green-600';
    if (value >= 90) return 'bg-blue-600';
    if (value >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (img) {
      img.src =
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png';
    }
  }

  ngOnInit(): void {
    this.loadFavorites();

    const name = this.route.snapshot.paramMap.get('name');
    if (!name) return;

    this.pokemonService.getPokemonByName(name).subscribe({
      next: (data) => {
        // On initialise tout ce qui est essentiel pour l'affichage rapide
        this.pokemon = {
          name: data.name,
          id: data.id,
          types: data.types,
          sprite: data.sprites.other['official-artwork'].front_default,
          height: data.height,
          weight: data.weight,
        };
        this.loading = false;

        // Charger les stats et abilities en différé
        setTimeout(() => {
          this.pokemon.stats = data.stats;
          this.pokemon.abilities = data.abilities;
          this.statsLoaded = true;
        }, 50); // petit timeout
      },
      error: () => {
        this.loading = false;
      },
    });
  }
}
