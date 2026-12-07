export type PersonStatus = 'interested' | 'follow_up' | 'not_home' | 'archived';

export type VisitType = 'visit' | 'not_home';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Visit {
  id: string;
  timestamp: string; // ISO 8601
  type: VisitType;
  notes: string;
  nextTopic: string;
}

export interface Person {
  id: string;
  name: string;
  address: string;
  unit: string;
  location: GeoPoint | null;
  description: string;
  status: PersonStatus;
  bestTimeToVisit: string;
  visits: Visit[];
  createdAt: string;
  updatedAt: string;
}

export type AppLanguage = 'en' | 'es';

export interface AppSettings {
  units: 'imperial' | 'metric';
  theme: 'system' | 'light' | 'dark';
  language: AppLanguage;
  lastBackupAt: string | null;
}

export type ExportScope = 'single' | 'batch' | 'full';

export interface ReturnVisitExportFile {
  schema: 'return-visit';
  version: 1;
  exportedAt: string;
  scope: ExportScope;
  records: Person[];
}

export const STATUS_META: Record<
  PersonStatus,
  { label: string; color: string; bgLight: string; bgDark: string }
> = {
  interested: {
    label: 'Interested',
    color: '#15803D',
    bgLight: '#DCFCE7',
    bgDark: 'rgba(34, 197, 94, 0.2)',
  },
  follow_up: {
    label: 'Follow-up',
    color: '#0A66C2',
    bgLight: '#DBEAFE',
    bgDark: 'rgba(59, 130, 246, 0.22)',
  },
  not_home: {
    label: 'Not Home',
    color: '#B45309',
    bgLight: '#FEF3C7',
    bgDark: 'rgba(245, 158, 11, 0.22)',
  },
  archived: {
    label: 'Archived',
    color: '#64748B',
    bgLight: '#E2E8F0',
    bgDark: 'rgba(148, 163, 184, 0.2)',
  },
};

export const DEFAULT_SETTINGS: AppSettings = {
  units: 'imperial',
  theme: 'system',
  language: 'en',
  lastBackupAt: null,
};
