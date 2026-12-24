import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminCinemas } from './admin-cinemas';

describe('AdminCinemas', () => {
  let component: AdminCinemas;
  let fixture: ComponentFixture<AdminCinemas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminCinemas],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminCinemas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
