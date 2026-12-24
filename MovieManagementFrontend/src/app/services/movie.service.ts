import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { MovieRequest } from '../models/movie-request';

import { Movie } from '../models/movie';

@Injectable({
  providedIn: 'root',
})
export class MovieService {
  private apiUrl = `${environment.apiUrl}/movies`;

  constructor(private http: HttpClient) {}

  // Create Movie
  createMovie(request: MovieRequest): Observable<any> {
    return this.http.post(this.apiUrl, request);
  }

  // Update Movie
  updateMovie(id: number, request: MovieRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, request);
  }

  // Delete Movie
  deleteMovie(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
  // Get all movies
  getMovies(): Observable<Movie[]> {
    return this.http.get<Movie[]>(this.apiUrl);
  }

  // Get movie by ID
  getMovieById(id: number): Observable<Movie> {
    return this.http.get<Movie>(`${this.apiUrl}/${id}`);
  }
}
