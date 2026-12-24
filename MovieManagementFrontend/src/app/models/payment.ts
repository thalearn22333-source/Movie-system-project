export interface Payment {
  id: number;
  bookingId: number;
  userName: string;
  amount: number;
  paymentMethod: string;
  paymentStatus: string;
  paymentDate: string | null;
}
