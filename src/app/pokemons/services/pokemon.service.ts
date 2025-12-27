import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  private apiUrl = 'https://pokeapi.co/api/v2/pokemon?limit=200';

  constructor(private http: HttpClient) {}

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
  getPokemonByName(name: string): Observable<any> {
    return this.http.get<any>(`https://pokeapi.co/api/v2/pokemon/${name}`);
  }
}
