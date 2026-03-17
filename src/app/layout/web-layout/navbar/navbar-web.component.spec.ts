import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavbarWebComponent } from './navbar-web.component';

describe('NavbarComponent', () => {
  let component: NavbarWebComponent;
  let fixture: ComponentFixture<NavbarWebComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarWebComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NavbarWebComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
