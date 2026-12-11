import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SubmoduleService, SUBMODULES_URL, submodulesUrl } from './submodule.service';
import { Submodule } from './submodule.model';

describe('SubmoduleService', () => {
  let service: SubmoduleService;
  let http: HttpTestingController;
  const submodule: Submodule = { id: 's1', name: 'Object-Oriented Programming' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SubmoduleService);
    http = TestBed.inject(HttpTestingController);
  });

  // Fails the test if a request was sent that no test expected.
  afterEach(() => http.verify());

  it('builds the URL of the sub-modules of a module', () => {
    expect(submodulesUrl('m1')).toBe('/api/modules/m1/submodules');
  });

  it('gets all sub-modules with GET /api/submodules', () => {
    let result: Submodule[] | undefined;
    service.getSubmodules().subscribe((r) => (result = r));

    const req = http.expectOne(SUBMODULES_URL);
    expect(req.request.method).toBe('GET');
    req.flush([submodule]);
    expect(result).toEqual([submodule]);
  });

  it('gets the sub-modules of a module with GET /api/modules/{moduleId}/submodules', () => {
    let result: Submodule[] | undefined;
    service.getSubmodulesForModule('m1').subscribe((r) => (result = r));

    const req = http.expectOne('/api/modules/m1/submodules');
    expect(req.request.method).toBe('GET');
    req.flush([submodule]);
    expect(result).toEqual([submodule]);
  });

  it('creates a sub-module with POST /api/submodules', () => {
    let result: Submodule | undefined;
    service
      .createSubmodule({ name: 'Object-Oriented Programming', moduleId: 'm1' })
      .subscribe((r) => (result = r));

    const req = http.expectOne(SUBMODULES_URL);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Object-Oriented Programming', moduleId: 'm1' });
    req.flush(submodule);
    expect(result).toEqual(submodule);
  });
});
