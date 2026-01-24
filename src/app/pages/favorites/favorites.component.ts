import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject, forkJoin, of } from 'rxjs';
import { catchError, map, takeUntil } from 'rxjs/operators';

import { CountryService } from '../../countries/services/country.service';
import { PokemonService } from '../../pokemons/services/pokemon.service';
import { LoaderComponent } from '../../shared/loader/loader.component';

type FavoriteCountry = {
  cca3: string;
  name: string;
  flag?: string;
  region?: string;
};

type FavoritePokemon = {
  name: string;
  id?: number;
  image?: string;
  types?: string[];
};

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, RouterLink, LoaderComponent],
  templateUrl: './favorites.component.html',
})
export class FavoritesComponent implements OnInit, OnDestroy {
  favoriteCountryCodes: string[] = [];
  favoritePokemonNames: string[] = [];

  countries: FavoriteCountry[] = [];
  pokemons: FavoritePokemon[] = [];

  loadingCountries = true;
  loadingPokemons = true;

  private destroy$ = new Subject<void>();

  constructor(
    private countryService: CountryService,
    private pokemonService: PokemonService
  ) {}

  ngOnInit(): void {
    this.loadFromStorage();
    this.loadFavoriteCountries();
    this.loadFavoritePokemons();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  removeCountry(code: string): void {
    this.favoriteCountryCodes = this.favoriteCountryCodes.filter((c) => c !== code);
    localStorage.setItem('favoriteCountries', JSON.stringify(this.favoriteCountryCodes));
    this.countries = this.countries.filter((c) => c.cca3 !== code);
  }

  removePokemon(name: string): void {
    this.favoritePokemonNames = this.favoritePokemonNames.filter((n) => n !== name);
    localStorage.setItem('favoritePokemons', JSON.stringify(this.favoritePokemonNames));
    this.pokemons = this.pokemons.filter((p) => p.name !== name);
  }

  private loadFromStorage(): void {
    const savedCountries = localStorage.getItem('favoriteCountries');
    this.favoriteCountryCodes = savedCountries ? JSON.parse(savedCountries) : [];

    const savedPokemons = localStorage.getItem('favoritePokemons');
    this.favoritePokemonNames = savedPokemons ? JSON.parse(savedPokemons) : [];
  }

  private loadFavoriteCountries(): void {
    if (!this.favoriteCountryCodes.length) {
      this.countries = [];
      this.loadingCountries = false;
      return;
    }

    this.loadingCountries = true;

    const requests = this.favoriteCountryCodes.map((code) =>
      this.countryService.getCountryByCode(code).pipe(
        map((data: any) => {
          const c = Array.isArray(data) ? data[0] : data;
          return {
            cca3: c?.cca3 ?? code,
            name: c?.name?.common ?? code,
            flag: c?.flags?.svg,
            region: c?.region,
          } as FavoriteCountry;
        }),
        catchError(() =>
          of({
            cca3: code,
            name: code,
          } as FavoriteCountry)
        )
      )
    );

    forkJoin(requests)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (countries) => {
          this.countries = countries.sort((a, b) => a.name.localeCompare(b.name));
          this.loadingCountries = false;
        },
        error: () => {
          this.loadingCountries = false;
        },
      });
  }

  private loadFavoritePokemons(): void {
    if (!this.favoritePokemonNames.length) {
      this.pokemons = [];
      this.loadingPokemons = false;
      return;
    }

    this.loadingPokemons = true;

    const requests = this.favoritePokemonNames.map((name) =>
      this.pokemonService.getPokemonByName(name).pipe(
        map((data: any) => {
          const id = data?.id;
          const image = id
            ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
            : undefined;
          const types = (data?.types ?? [])
            .map((t: any) => t?.type?.name)
            .filter(Boolean);

          return {
            name: data?.name ?? name,
            id,
            image,
            types,
          } as FavoritePokemon;
        }),
        catchError(() =>
          of({
            name,
          } as FavoritePokemon)
        )
      )
    );

    forkJoin(requests)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (pokemons) => {
          this.pokemons = pokemons.sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
          this.loadingPokemons = false;
        },
        error: () => {
          this.loadingPokemons = false;
        },
      });
  }
}
