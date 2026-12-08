import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CLASSES_URL, ClassesService } from './classes.service';
import { ClassGroup } from './classes.model';

describe('ClassesService', () => {
  let service: ClassesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ClassesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('calls the same URL as the backend controller', () => {
    // Literal on purpose: if someone changes CLASSES_URL by mistake, this test fails.
    expect(CLASSES_URL).toBe('/api/class-groups');
  });

  it('creates a class with POST /api/class-groups', () => {
    const created: ClassGroup = { id: '1', name: 'JAVA_2026_11' };
    let result: ClassGroup | undefined;

    service.createClass({ name: 'JAVA_2026_11' }).subscribe((r) => (result = r));
    const req = http.expectOne('/api/class-groups');
    req.flush(created);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'JAVA_2026_11' });
    expect(result).toEqual(created);
  });
});
