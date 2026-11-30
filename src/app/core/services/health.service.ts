import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class HealthService {
  private http = inject(HttpClient);
  ping() {
    return this.http.get<{ status: string }>('/api/health');
  }
}
