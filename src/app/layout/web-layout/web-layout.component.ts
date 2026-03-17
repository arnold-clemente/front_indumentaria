import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NavbarWebComponent } from './navbar/navbar-web.component';
import { FooterWebComponent } from './footer-web/footer-web.component';

@Component({
  selector: 'app-web-layout',
  standalone: true,
  templateUrl: './web-layout.component.html',
  styleUrls: ['./web-layout.component.scss'],
  imports: [RouterModule, NavbarWebComponent, FooterWebComponent],
})
export class WebLayoutComponent {

}
