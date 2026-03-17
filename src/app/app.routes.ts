import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [

  // WEB PUBLICA
  {
    path: '',
    loadChildren: () =>
      import('./features/web/web.module')
        .then(m => m.WebModule)
  },

  // PANEL ADMIN
  {
    path: 'admin',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./features/admin/admin.module')
        .then(m => m.AdminModule)
  }

];
