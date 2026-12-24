import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminCinemaRooms } from './admin-cinema-rooms';

describe('AdminCinemaRooms', () => {
  let component: AdminCinemaRooms;
  let fixture: ComponentFixture<AdminCinemaRooms>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminCinemaRooms],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminCinemaRooms);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
