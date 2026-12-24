export interface Seat {
  id: number;
  seatNumber: string;
  seatType: string;
  roomId: number;
  roomName?: string;
  cinemaName?: string;
  isAvailable?: boolean;
  isOccupied?: boolean;
}
