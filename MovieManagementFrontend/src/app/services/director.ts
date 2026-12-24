import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Director } from '../models/director';

@Injectable({
  providedIn: 'root',
})
export class DirectorService {
  private apiUrl = `${environment.apiUrl}/directors`;

  constructor(private http: HttpClient) {}

  getDirectors(): Observable<Director[]> {
    return this.http.get<Director[]>(this.apiUrl);
  }
  createDirector(request: {
    fullName: string;
    gender: string;
    dateOfBirth: string | null;
    nationality: string;
  }): Observable<any> {
    return this.http.post(this.apiUrl, request);
  }
  updateDirector(
    id: number,
    request: {
      fullName: string;
      gender: string;
      dateOfBirth: string | null;
      nationality: string;
    },
  ): Observable<string> {
    return this.http.put(`${this.apiUrl}/${id}`, request, { responseType: 'text' });
  }
  deleteDirector(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${id}`, { responseType: 'text' });
  }
}
