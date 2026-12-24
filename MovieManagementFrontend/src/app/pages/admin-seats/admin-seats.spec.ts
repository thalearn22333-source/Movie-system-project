import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminSeats } from './admin-seats';

describe('AdminSeats', () => {
  let component: AdminSeats;
  let fixture: ComponentFixture<AdminSeats>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSeats],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminSeats);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
