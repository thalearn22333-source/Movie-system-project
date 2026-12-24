import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Actor } from '../models/actor';

@Injectable({
  providedIn: 'root',
})
export class ActorService {
  private apiUrl = `${environment.apiUrl}/actors`;

  constructor(private http: HttpClient) {}

  getActors(): Observable<Actor[]> {
    return this.http.get<Actor[]>(this.apiUrl);
  }
  createActor(request: {
    fullName: string;
    gender: string;
    dateOfBirth: string | null;
    nationality: string;
  }): Observable<any> {
    return this.http.post(this.apiUrl, request);
  }
  updateActor(
    id: number,
    request: {
      fullName: string;
      gender: string;
      dateOfBirth: string | null;
      nationality: string;
    },
  ): Observable<string> {
    return this.http.put(`${this.apiUrl}/${id}`, request, {
      responseType: 'text',
    });
  }
  deleteActor(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      responseType: 'text',
    });
  }
}
