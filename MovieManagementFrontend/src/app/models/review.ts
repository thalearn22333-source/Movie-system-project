export interface Review {
  id: number;
  userId: number;
  userName: string;
  movieId: number;
  movieTitle: string;
  rating: number;
  comment: string;
  createdAt: string;
}
