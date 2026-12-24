import { TestBed } from '@angular/core/testing';
import { CinemaRoom } from './cinema-room';

describe('CinemaRoom', () => {
  let service: CinemaRoom;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CinemaRoom);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
