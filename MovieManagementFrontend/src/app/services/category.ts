import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Category } from '../models/category';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private apiUrl = `${environment.apiUrl}/categories`;

  constructor(private http: HttpClient) {}

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.apiUrl);
  }
  createCategory(request: { categoryName: string; description: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}`, request);
  }
  updateCategory(
    id: number,
    request: {
      categoryName: string;
      description: string;
    },
  ): Observable<string> {
    return this.http.put(`${this.apiUrl}/${id}`, request, { responseType: 'text' });
  }
  deleteCategory(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${id}`, { responseType: 'text' });
  }
}
