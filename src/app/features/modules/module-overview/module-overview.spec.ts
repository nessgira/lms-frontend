import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModuleOverview } from './module-overview';

describe('ModuleOverview', () => {
  let component: ModuleOverview;
  let fixture: ComponentFixture<ModuleOverview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModuleOverview],
    }).compileComponents();

    fixture = TestBed.createComponent(ModuleOverview);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
