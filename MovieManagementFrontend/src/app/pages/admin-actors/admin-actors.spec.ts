import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminActors } from './admin-actors';

describe('AdminActors', () => {
  let component: AdminActors;
  let fixture: ComponentFixture<AdminActors>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminActors],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminActors);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
