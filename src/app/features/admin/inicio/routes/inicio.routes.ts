import { Routes } from '@angular/router';
import { permissionGuard } from '../../../../core/guards/permission.guard';
import { permisos } from '../../../../core/static/permision';

export const INICIO_ROUTES: Routes = [
  {
    path: '',
    canActivate: [permissionGuard],
    data: { permission: permisos.INICIO.BIENVENIDA },
    loadComponent: () =>
      import('../pages/inicio-page/inicio-page.component')
        .then(m => m.InicioPageComponent)
  }
];