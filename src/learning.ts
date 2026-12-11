export type LearningResource = {
  skill: string;
  title: string;
  format: 'Curso' | 'Mentoría' | 'Certificación' | 'Taller';
  durationHours: number;
  provider: string;
};

export type InternalApplication = {
  vacancyId: string;
  roleTitle: string;
  department: string;
  matchPct: number;
  status: 'Postulado';
  appliedAt: string;
};

const LEARNING_CATALOG: Record<string, Omit<LearningResource, 'skill'>> = {
  'Atención al cliente': {
    title: 'Experiencia del Cliente y Resolución Efectiva',
    format: 'Curso',
    durationHours: 4,
    provider: 'Academia Comercial',
  },
  Inventario: {
    title: 'Control de Inventarios y Exactitud de Stock',
    format: 'Curso',
    durationHours: 6,
    provider: 'Academia Operaciones',
  },
  Logística: {
    title: 'Planeación de Rutas y Logística de Última Milla',
    format: 'Taller',
    durationHours: 8,
    provider: 'Academia Operaciones',
  },
  Excel: {
    title: 'Excel Intermedio-Avanzado: Tablas Dinámicas y KPIs',
    format: 'Curso',
    durationHours: 6,
    provider: 'Academia Digital',
  },
  'Análisis de datos': {
    title: 'Tableros de Indicadores (Power BI y KPIs)',
    format: 'Certificación',
    durationHours: 10,
    provider: 'Academia Digital',
  },
  Ventas: {
    title: 'Negociación Consultiva y Cierre de Cuentas',
    format: 'Taller',
    durationHours: 6,
    provider: 'Academia Comercial',
  },
  'Liderazgo de equipos': {
    title: 'Liderazgo Situacional y Feedback 1:1',
    format: 'Mentoría',
    durationHours: 8,
    provider: 'Escuela de Líderes',
  },
  Coordinación: {
    title: 'Coordinación Operativa y Seguimiento de Acuerdos',
    format: 'Curso',
    durationHours: 4,
    provider: 'Escuela de Líderes',
  },
  'Compras y proveedores': {
    title: 'Negociación con Proveedores y Abastecimiento',
    format: 'Curso',
    durationHours: 5,
    provider: 'Academia Operaciones',
  },
  Facturación: {
    title: 'Facturación CFDI 4.0 y Ciclo de Cobranza',
    format: 'Curso',
    durationHours: 4,
    provider: 'Academia Finanzas',
  },
  'Redes sociales': {
    title: 'Estrategia de Contenidos y Canales Digitales',
    format: 'Curso',
    durationHours: 5,
    provider: 'Academia Comercial',
  },
  'Manejo de caja': {
    title: 'Control de Caja, Cortes y Conciliación Diaria',
    format: 'Taller',
    durationHours: 3,
    provider: 'Academia Finanzas',
  },
  Contabilidad: {
    title: 'Fundamentos Contables y Conciliaciones',
    format: 'Curso',
    durationHours: 8,
    provider: 'Academia Finanzas',
  },
  'Control de calidad': {
    title: 'Auditorías Internas y Estándares de Calidad',
    format: 'Certificación',
    durationHours: 8,
    provider: 'Academia Calidad',
  },
  'Mejora de procesos': {
    title: 'Lean Operations y Optimización de Procesos',
    format: 'Certificación',
    durationHours: 10,
    provider: 'Academia Operaciones',
  },
  'Comunicación escrita': {
    title: 'Redacción Ejecutiva y Documentación Clara',
    format: 'Taller',
    durationHours: 3,
    provider: 'Academia Interna',
  },
  'ERP / SAP': {
    title: 'Operación Práctica en ERP / SAP Corporativo',
    format: 'Curso',
    durationHours: 12,
    provider: 'Academia Digital',
  },
  Inglés: {
    title: 'Inglés de Negocios para Equipos Internos',
    format: 'Curso',
    durationHours: 16,
    provider: 'Idiomas Corporativos',
  },
  'Gestión de proyectos': {
    title: 'Gestión Ágil de Proyectos (Scrum y Cronogramas)',
    format: 'Certificación',
    durationHours: 10,
    provider: 'Academia Digital',
  },
  'Manejo de vehículos': {
    title: 'Seguridad Vial y Operación de Flotilla',
    format: 'Taller',
    durationHours: 4,
    provider: 'Academia Operaciones',
  },
};

export function getLearningResource(skill: string): LearningResource {
  const entry = LEARNING_CATALOG[skill];
  if (entry) return { skill, ...entry };
  return {
    skill,
    title: `Ruta formativa: ${skill}`,
    format: 'Curso',
    durationHours: 4,
    provider: 'Academia Interna',
  };
}

export function computeRoleMatchPct(employeeSkills: string[], roleSkills: string[]): number {
  if (roleSkills.length === 0) return 0;
  const owned = new Set(employeeSkills);
  const hits = roleSkills.filter((s) => owned.has(s)).length;
  return Math.round((hits / roleSkills.length) * 100);
}
