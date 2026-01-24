import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, shareReplay, map, catchError } from 'rxjs';
import { PokemonListItem, PokemonDetail } from '../../shared/types/pokemon.types';

@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  private apiUrl = 'https://pokeapi.co/api/v2/pokemon?limit=2000';
  private pokemonByNameCache = new Map<string, Observable<PokemonDetail>>();

  constructor(private http: HttpClient) {}

  getPokemonPage(limit: number, offset: number): Observable<{ count: number; results: PokemonListItem[] }> {
    return this.http
      .get<any>(`https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`)
      .pipe(
        map((response) => {
          return {
            count: response?.count ?? 0,
            results: (response?.results ?? []).map((p: any, index: number) => {
              const parts = (p?.url ?? '').split('/').filter((s: string) => s.length > 0);
              const id = parts.length ? parts[parts.length - 1] : offset + index + 1;
              const image = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

              return {
                name: p.name,
                url: p.url,
                image,
                id: Number(id),
              };
            }),
          };
        })
      );
  }

  getTypes(): Observable<string[]> {
    return this.http
      .get<any>('https://pokeapi.co/api/v2/type')
      .pipe(map((res) => (res?.results ?? []).map((t: any) => t.name)));
  }

  getPokemonsByType(type: string): Observable<any> {
    return this.http.get<any>(`https://pokeapi.co/api/v2/type/${type}`).pipe(
      map((response) => {
        return {
          results: (response?.pokemon ?? []).map((p: any) => {
            const url = p?.pokemon?.url as string;
            const name = p?.pokemon?.name as string;
            const parts = (url ?? '').split('/').filter((s: string) => s.length > 0);
            const id = parts.length ? parts[parts.length - 1] : undefined;
            const image = id
              ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
              : undefined;

            return {
              name,
              url,
              image,
              id: id ? Number(id) : undefined,
            };
          }),
        };
      })
    );
  }

  /**
   * Récupère la liste des Pokémon
   */
  getAllPokemons(): Observable<any> {
    return this.http.get<any>(this.apiUrl).pipe(
      map((response) => {
        // On ajoute l'URL de l'image pour chaque Pokémon
        // On récupère l'ID depuis l'URL fournie par l'API plutôt que d'utiliser l'index,
        // cela évite les décalages si la liste est paginée ou si l'ordre change.
        return {
          results: response.results.map((p: any, index: number) => {
            // Extrait l'id depuis p.url (ex: https://pokeapi.co/api/v2/pokemon/1/)
            const parts = p.url.split('/').filter((s: string) => s.length > 0);
            const id = parts.length ? parts[parts.length - 1] : index + 1;
            // Utilise l'artwork officiel pour de meilleures images
            const image = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
            return {
              name: p.name,
              url: p.url,
              image,
              id: Number(id),
            };
          }),
        };
      })
    );
  }

  /**
   * Récupère les détails d'un Pokémon par son nom
   */
  getPokemonByName(name: string): Observable<PokemonDetail> {
    const key = (name ?? '').trim().toLowerCase();
    const existing = this.pokemonByNameCache.get(key);
    if (existing) return existing;

    const req$ = this.http
      .get<PokemonDetail>(`https://pokeapi.co/api/v2/pokemon/${key}`)
      .pipe(shareReplay(1));

    this.pokemonByNameCache.set(key, req$);
    return req$;
  }
}
