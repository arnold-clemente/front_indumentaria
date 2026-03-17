import { INavData } from '@coreui/angular';

export interface NavItem extends INavData {
  permission?: string;
  children?: NavItem[];
}
