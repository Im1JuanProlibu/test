export type NavItem = { label: string; href: string; index: string; hint: string };

export const mainNav: NavItem[] = [
  { index: '01', label: 'Inicio', href: '/', hint: 'La próxima versión' },
  { index: '02', label: 'Proyectos', href: '/proyectos', hint: 'El trabajo habla' },
  { index: '03', label: 'Servicios', href: '/servicios', hint: 'Lo que hacemos' },
  { index: '04', label: 'Nosotros', href: '/nosotros', hint: 'Dos perspectivas' },
  { index: '05', label: 'Contacto', href: '/contacto', hint: '¿Listos para evolucionar?' },
];

export const legalNav: NavItem[] = [
  { index: '—', label: 'Privacidad', href: '/privacidad', hint: 'Política de privacidad' },
];
