import { NavItem } from './nav.model';
import { permisos } from '../../core/static/permision';

export const navItems: NavItem[] = [
  {
    name: 'Dashboard',
    url: '/dashboard',
    iconComponent: { name: 'cil-speedometer' },
    badge: {
      color: 'info',
      text: 'NEW'
    }
  },
  {
    name: 'Menú',
    title: true
  },

  {
    name: 'Usuarios',
    iconComponent: { name: 'cil-user' },
    url: '/admin/usuarios',
    permission: permisos.USUARIO.LIST
  },
  {
    name: 'Tiendas',
    iconComponent: { name: 'cil-user' },
    url: '/admin/tiendas',
    permission: permisos.TIENDA.LIST
  },
];
