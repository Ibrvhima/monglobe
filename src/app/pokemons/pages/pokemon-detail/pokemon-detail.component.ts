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

  constructor(
    private route: ActivatedRoute,
    private pokemonService: PokemonService
  ) {}

  ngOnInit(): void {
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
