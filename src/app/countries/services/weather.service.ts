import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private apiUrl = 'https://api.openweathermap.org/data/2.5/weather';
  private apiKey = environment.openWeatherApiKey;

  constructor(private http: HttpClient) {}

  getWeather(lat: number, lon: number): Observable<any> {
    if (!this.apiKey) {
      return throwError(() => new Error('Clé OpenWeather API manquante. Configurez openWeatherApiKey dans environment.ts'));
    }
    return this.http.get<any>(
      `${this.apiUrl}?lat=${lat}&lon=${lon}&units=metric&appid=${this.apiKey}&lang=fr`
    ).pipe(
      catchError(() => throwError(() => new Error('Impossible de charger la météo. Vérifiez la clé API OpenWeather.')))
    );
  }
}
