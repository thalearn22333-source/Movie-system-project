import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CinemaRoom } from '../models/cinema-room';

@Injectable({
  providedIn: 'root',
})
export class CinemaRoomService {
  private apiUrl = `${environment.apiUrl}/cinemarooms`;

  constructor(private http: HttpClient) {}

  // Get all cinema rooms
  getCinemaRooms(): Observable<CinemaRoom[]> {
    return this.http.get<CinemaRoom[]>(this.apiUrl);
  }

  // Create cinema room
  createCinemaRoom(request: { roomName: string; cinemaId: number }): Observable<any> {
    return this.http.post(this.apiUrl, request);
  }

  // Update cinema room
  updateCinemaRoom(
    id: number,
    request: {
      roomName: string;
      cinemaId: number;
    },
  ): Observable<string> {
    return this.http.put(`${this.apiUrl}/${id}`, request, {
      responseType: 'text',
    });
  }

  // Delete cinema room
  deleteCinemaRoom(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      responseType: 'text',
    });
  }
}
