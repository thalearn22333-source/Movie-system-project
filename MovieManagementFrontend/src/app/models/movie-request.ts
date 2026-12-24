export interface MovieRequest {
  title: string;
  description?: string | null;
  duration: number;
  releaseDate?: string | null;
  poster?: string | null;
  trailerUrl?: string | null;
  rating?: number | null;
  categoryId: number;
  directorId: number;
}
