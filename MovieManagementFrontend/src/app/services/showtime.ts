import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Showtime } from '../models/showtime';

@Injectable({
  providedIn: 'root',
})
export class ShowtimeService {
  private apiUrl = `${environment.apiUrl}/showtimes`;

  constructor(private http: HttpClient) {}

  // GET: Get all showtimes
  getShowtimes(): Observable<Showtime[]> {
    return this.http.get<Showtime[]>(this.apiUrl);
  }

  // POST: Create showtime
  createShowtime(request: {
    movieId: number;
    roomId: number;
    startTime: string;
    endTime: string;
    price: number;
  }): Observable<Showtime> {
    return this.http.post<Showtime>(this.apiUrl, request);
  }

  // PUT: Update showtime
  updateShowtime(
    id: number,
    request: {
      movieId: number;
      roomId: number;
      startTime: string;
      endTime: string;
      price: number;
    },
  ): Observable<string> {
    return this.http.put(`${this.apiUrl}/${id}`, request, {
      responseType: 'text',
    });
  }

  // DELETE: Delete showtime
  deleteShowtime(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      responseType: 'text',
    });
  }
}
