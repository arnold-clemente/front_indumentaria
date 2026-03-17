import { Routes } from '@angular/router';
import { permissionGuard } from '../../../../core/guards/permission.guard';
import { permisos } from '../../../../core/static/permision';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    canActivate: [permissionGuard],
    data: { permission: permisos.USUARIO.LIST },
    loadComponent: () =>
      import('../pages/users-list/users-list.component')
        .then(m => m.UsersListComponent)
  }
];