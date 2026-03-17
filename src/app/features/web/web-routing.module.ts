import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WebLayoutComponent } from '../../layout/web-layout/web-layout.component';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './login/login.component';
import { IniciarSesionComponent } from './iniciar-sesion/iniciar-sesion.component';
import { guestGuard } from '../../core/guards/guest.guard';

const routes: Routes = [

  {
    path: '',
    component: WebLayoutComponent,
    children: [

      { path: '', component: HomeComponent },
      {
        path: 'login',
        component: LoginComponent,
        canActivate: [guestGuard]
      },
      { path: 'iniciar-sesion', component: IniciarSesionComponent }

    ]
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WebRoutingModule { }
