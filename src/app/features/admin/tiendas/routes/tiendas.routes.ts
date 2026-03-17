import { Routes } from '@angular/router';
import { permissionGuard } from '../../../../core/guards/permission.guard';
import { permisos } from '../../../../core/static/permision';

export const TIENDAS_ROUTES: Routes = [
    {
        path: '',
        canActivate: [permissionGuard],
        data: { permission: permisos.TIENDA.LIST },
        loadComponent: () =>
            import('../pages/tiendas-list/tiendas-list.component')
                .then(m => m.TiendasListComponent)
    },
    {
        path: 'nuevo',
        canActivate: [permissionGuard],
        data: { permission: permisos.TIENDA.LIST },
        loadComponent: () =>
            import('../pages/tienda-create/tienda-create.component')
                .then(m => m.TiendaCreateComponent)
    }
];