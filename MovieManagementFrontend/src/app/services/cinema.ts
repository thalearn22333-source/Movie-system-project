import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Cinema } from '../models/cinema';

@Injectable({
  providedIn: 'root',
})
export class CinemaService {
  private apiUrl = `${environment.apiUrl}/cinemas`;

  constructor(private http: HttpClient) {}

  // Get all cinemas
  getCinemas(): Observable<Cinema[]> {
    return this.http.get<Cinema[]>(this.apiUrl);
  }

  // Create cinema
  createCinema(request: {
    cinemaName: string;
    location: string | null;
    phone: string | null;
  }): Observable<any> {
    return this.http.post(this.apiUrl, request);
  }

  // Update cinema
  updateCinema(
    id: number,
    request: {
      cinemaName: string;
      location: string | null;
      phone: string | null;
    },
  ): Observable<string> {
    return this.http.put(`${this.apiUrl}/${id}`, request, {
      responseType: 'text',
    });
  }

  // Delete cinema
  deleteCinema(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      responseType: 'text',
    });
  }
}
