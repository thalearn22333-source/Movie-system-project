export interface Booking {
  id: number;
  userId: number;
  userName: string;
  showtimeId: number;
  movieTitle: string;
  cinemaName: string;
  roomName: string;
  bookingDate: string;
  totalPrice: number;
  status: string;
  seatIds: number[];
}
