import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CountryService {
  private apiUrl = 'https://restcountries.com/v3.1';

  constructor(private http: HttpClient) {}

  // Liste des pays avec les champs nécessaires pour la page liste
  getAllCountries(): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}/all?fields=name,flags,region,cca3`
    );
  }

  // Détail d’un pays, tous les champs nécessaires
  getCountryByCode(code: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/alpha/${code}`);
  }
}
