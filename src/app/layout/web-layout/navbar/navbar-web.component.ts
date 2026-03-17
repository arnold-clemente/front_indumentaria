import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-navbar-web',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './navbar-web.component.html',
  styleUrl: './navbar-web.component.scss'
})
export class NavbarWebComponent {

  isMenuOpen = false;

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }
}
