import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HealthService } from './health.service';

describe('HealthService', () => {
  it('calls GET /api/health', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const service = TestBed.inject(HealthService);
    const http = TestBed.inject(HttpTestingController);

    let result: unknown;
    service.ping().subscribe((r) => (result = r));
    http.expectOne('/api/health').flush({ status: 'UP' });

    expect(result).toEqual({ status: 'UP' });
    http.verify();
  });
});
