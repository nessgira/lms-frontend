import { Component, HostListener, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Header } from './header/header';
import { Footer } from './footer/footer';
import { ErrorMessage } from '../../shared/components/error-message/error-message';
import { CurrentUserService } from '../user/current-user.service';

interface NavItem {
  label: string;
  path: string;
  icon: string; // bootstrap-icons class
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Header, Footer, ErrorMessage],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {
  protected readonly navOpen = signal(false);
  protected readonly currentUser = inject(CurrentUserService);

  // Paths are placeholders until the feature routes exist
  protected readonly navGroups: NavGroup[] = [
    {
      label: 'learn',
      items: [
        { label: 'Dashboard', path: '/dashboard', icon: 'bi-grid-1x2' },
        { label: 'Courses', path: '/courses', icon: 'bi-journal-code' },
        { label: 'Classes', path: '/classes', icon: 'bi-people' },
        { label: 'My learning', path: '/my-learning', icon: 'bi-mortarboard' },
        { label: 'Progress', path: '/progress', icon: 'bi-graph-up-arrow' },
      ],
    },
    {
      label: 'feedback',
      items: [
        { label: 'Assignments', path: '/assignments', icon: 'bi-clipboard-check' },
        { label: 'Feedback', path: '/feedback', icon: 'bi-chat-square-text' },
      ],
    },
  ];

  toggleNav(): void {
    this.navOpen.update((open) => !open);
  }

  closeNav(): void {
    this.navOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeNav();
  }
}
