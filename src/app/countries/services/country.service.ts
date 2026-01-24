import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { CountryListItem, CountryDetail } from '../../shared/types/country.types';

@Injectable({ providedIn: 'root' })
export class CountryService {
  private apiUrl = 'https://restcountries.com/v3.1';

  constructor(private http: HttpClient) {}

  // Liste des pays avec les champs nécessaires pour la page liste
  getAllCountries(): Observable<CountryListItem[]> {
    return this.http.get<CountryListItem[]>(
      `${this.apiUrl}/all?fields=name,flags,region,cca3,population,area`
    ).pipe(shareReplay(1));
  }

  // Détail d’un pays, tous les champs nécessaires
  getCountryByCode(code: string): Observable<CountryDetail> {
    return this.http.get<CountryDetail>(`${this.apiUrl}/alpha/${code}`);
  }
}
