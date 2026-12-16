import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { HealthService } from '../../services/health.service';
import { catchError, map, of } from 'rxjs';

@Component({
  imports: [RouterLink],
  selector: 'app-footer',
  styleUrl: './footer.scss',
  templateUrl: './footer.html',
})
export class Footer {
  protected readonly year = new Date().getFullYear();
  protected readonly version = '0.1.0';

  private readonly apiStatus = toSignal(
    inject(HealthService)
      .ping()
      .pipe(
        map((r) => r.status),
        catchError(() => of('DOWN')),
      ),
    { initialValue: '...' },
  );
}
