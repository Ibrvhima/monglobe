import { Routes } from '@angular/router';
import { CountryListComponent } from './pages/country-list/country-list.component';
import { CountryDetailComponent } from './pages/country-detail/country-detail.component';

export const countriesRoutes: Routes = [
  { path: '', component: CountryListComponent },
  { path: ':code', component: CountryDetailComponent }
];
