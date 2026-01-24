import { Routes } from '@angular/router';
import { HeroComponent } from './pages/home/home.component';
import { authGuard } from './auth/guards/auth.guard';
import { adminGuard } from './auth/guards/admin.guard';

export const routes: Routes = [
  // Login (public)
  { path: 'login', loadComponent: () => import('./auth/pages/login/login.component').then(m => m.LoginComponent) },

  // Page d'accueil (protégée)
  { path: '', component: HeroComponent, canActivate: [authGuard] },

  // Module Pays (lazy standalone components)
  {
    path: 'countries',
    canActivate: [authGuard],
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

  // Module Pokémon
  {
    path: 'pokemon',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pokemons/pages/pokemon-list/pokemon-list.component').then(
            (m) => m.PokemonListComponent
          ),
      },
      {
        path: ':name',
        loadComponent: () =>
          import('./pokemons/pages/pokemon-detail/pokemon-detail.component').then(
            (m) => m.PokemonDetailComponent
          ),
      },
    ],
  },

  // Favoris
  {
    path: 'favorites',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/favorites/favorites.component').then(
        (m) => m.FavoritesComponent
      ),
  },

  // Users (admin only)
  {
    path: 'users',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./auth/pages/users/users.component').then(
        (m) => m.UsersComponent
      ),
  },

  // Page 404
  {
    path: 'not-found',
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then(
        (m) => m.NotFoundComponent
      ),
  },


  // Fallback 404
  { path: '**', redirectTo: 'not-found', pathMatch: 'full' },
];
