import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Seat } from '../models/seat';

@Injectable({
  providedIn: 'root',
})
export class SeatService {
  private apiUrl = `${environment.apiUrl}/seats`;

  constructor(private http: HttpClient) {}

  // Get All Seats
  getSeats(): Observable<Seat[]> {
    return this.http.get<Seat[]>(this.apiUrl);
  }

  // Get Seat By ID
  getSeatById(id: number): Observable<Seat> {
    return this.http.get<Seat>(`${this.apiUrl}/${id}`);
  }

  // Create Seat
  createSeat(request: { seatNumber: string; seatType: string; roomId: number }): Observable<any> {
    return this.http.post(this.apiUrl, request);
  }

  // Update Seat
  updateSeat(
    id: number,
    request: {
      seatNumber: string;
      seatType: string;
      roomId: number;
    },
  ): Observable<string> {
    return this.http.put(`${this.apiUrl}/${id}`, request, {
      responseType: 'text',
    });
  }

  // Delete Seat
  deleteSeat(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      responseType: 'text',
    });
  }
}
