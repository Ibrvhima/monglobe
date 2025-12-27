import { Routes } from '@angular/router';
import { HeroComponent } from './pages/home/home.component';

export const routes: Routes = [
  // Page d'accueil
  { path: '', component: HeroComponent },

  // Module Pays (lazy standalone components)
  {
    path: 'countries',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./countries/pages/country-list/country-list.component').then(
            (m) => m.CountryListComponent
          ),
      },
      {
        path: ':code',
        loadComponent: () =>
          import('./countries/pages/country-detail/country-detail.component').then(
            (m) => m.CountryDetailComponent
          ),
      },
    ],
  },

  // Module Pokémons (lazy standalone components)
  {
  path: 'pokemons',
  children: [
    {
      path: '',
      loadComponent: () =>
        import('./pokemons/pages/pokemon-list/pokemon-list.component')
          .then(m => m.PokemonListComponent),
    },
    {
      path: ':name',
      loadComponent: () =>
        import('./pokemons/pages/pokemon-detail/pokemon-detail.component')
          .then(m => m.PokemonDetailComponent),
    },
  ],
},


  // Fallback 404 → redirige vers accueil
  { path: '**', redirectTo: '', pathMatch: 'full' },
];
