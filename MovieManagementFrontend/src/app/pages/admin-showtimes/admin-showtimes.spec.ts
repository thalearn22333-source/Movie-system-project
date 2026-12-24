import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminShowtimes } from './admin-showtimes';

describe('AdminShowtimes', () => {
  let component: AdminShowtimes;
  let fixture: ComponentFixture<AdminShowtimes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminShowtimes],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminShowtimes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
