import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminLayoutComponent } from '../../layout/admin-layout/admin-layout.component';

const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      {
        path: '',
        loadChildren: () =>
          import('./inicio/routes/inicio.routes')
            .then(m => m.INICIO_ROUTES)
      },
      {
        path: 'usuarios',
        loadChildren: () =>
          import('./users/routes/users.routes')
            .then(m => m.USERS_ROUTES)
      },
      {
        path: 'tiendas',
        loadChildren: () =>
          import('./tiendas/routes/tiendas.routes')
            .then(m => m.TIENDAS_ROUTES)
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }