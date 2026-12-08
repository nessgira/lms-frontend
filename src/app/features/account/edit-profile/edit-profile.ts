import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  email,
  FieldTree,
  form,
  FormField,
  FormRoot,
  maxLength,
  required,
  validate,
  ValidationError,
} from '@angular/forms/signals';
import { AuthService } from '../../../core/auth/auth.service';
import { CurrentUserService, UpdateProfileRequest } from '../../../core/user/current-user.service';
import { ErrorMessage } from '../../../shared/components/error-message/error-message';

/** Same limit as the backend (`@Size(max = 255)` on `displayName`). */
export const DISPLAY_NAME_MAX_LENGTH = 255;

/** Field error as returned by the backend on a 400 or 409: `[{ "field": "email", "message": "..." }]`. */
interface FieldError {
  field: string | null;
  message: string;
}

/**
 * Page where a logged-in user changes their display name and email (ACC-4).
 * The password is changed on Keycloak's own page.
 */
@Component({
  selector: 'app-edit-profile',
  imports: [FormField, FormRoot, RouterLink, ErrorMessage],
  templateUrl: './edit-profile.html',
  styleUrl: './edit-profile.scss',
})
export class EditProfile {
  protected readonly auth = inject(AuthService);
  private readonly currentUser = inject(CurrentUserService);
  private readonly router = inject(Router);

  protected readonly model = signal<UpdateProfileRequest>({
    displayName: this.auth.displayName(),
    email: this.auth.email(),
  });
  protected readonly form = form(
    this.model,
    (p) => {
      validate(p.displayName, ({ value }) =>
        value().trim() ? null : { kind: 'required', message: 'Display name is required.' },
      );
      maxLength(p.displayName, DISPLAY_NAME_MAX_LENGTH, {
        message: `Use at most ${DISPLAY_NAME_MAX_LENGTH} characters.`,
      });
      required(p.email, { message: 'Email is required.' });
      email(p.email, { message: 'Please enter a valid email address.' });
    },
    { submission: { action: () => this.save() } },
  );

  /** A backend error that belongs to no field (e.g. 500 or "cannot reach the server"). */
  protected readonly error = signal<HttpErrorResponse | null>(null);

  /** Runs only when the form is valid; returns the backend's field errors, if any. */
  private async save(): Promise<ValidationError.WithFieldTree[] | undefined> {
    this.error.set(null);
    const { displayName, email } = this.model();
    try {
      await firstValueFrom(
        this.currentUser.updateProfile({ displayName: displayName.trim(), email: email.trim() }),
      );
    } catch (error) {
      return this.fieldErrors(error as HttpErrorResponse);
    }
    // New token, so the navbar and the profile page show the new name and email.
    await this.auth.refreshToken();
    await this.router.navigateByUrl('/profile');
    return undefined;
  }

  /** Puts the backend's messages under the matching fields; anything else goes above the buttons. */
  private fieldErrors(error: HttpErrorResponse): ValidationError.WithFieldTree[] | undefined {
    const errors: FieldError[] = Array.isArray(error.error) ? error.error : [];
    const onFields = errors
      .filter((e) => e.field === 'displayName' || e.field === 'email')
      .map((e) => ({
        kind: 'server',
        message: e.message,
        fieldTree: this.form[e.field as keyof UpdateProfileRequest] as FieldTree<unknown>,
      }));
    if (onFields.length === 0) {
      this.error.set(error);
      return undefined;
    }
    return onFields;
  }
}
