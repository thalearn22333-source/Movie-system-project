export interface Movie {
  id: number;
  title: string;
  description?: string;
  duration: number;
  releaseDate?: string;
  poster?: string;
  trailerUrl?: string;
  rating: number;
  categoryId?: number;
  categoryName?: string;
  directorId?: number;
  directorName?: string;
}
