import type { AppLanguage, Person } from '../types/models';
import { getLocale, getTranslations } from '../i18n/translations';

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getPersonDisplayName(
  person: Pick<Person, 'name' | 'address' | 'unit'>,
  lang: AppLanguage = 'en'
): string {
  if (person.name.trim()) return person.name.trim();
  if (person.address.trim()) {
    return person.unit.trim()
      ? `${person.address.trim()}, ${person.unit.trim()}`
      : person.address.trim();
  }
  return getTranslations(lang).common.unnamedContact;
}

export function getFullAddress(
  person: Pick<Person, 'address' | 'unit'>,
  lang: AppLanguage = 'en'
): string {
  const addr = person.address.trim();
  const unit = person.unit.trim();
  if (addr && unit) return `${addr}, ${unit}`;
  return addr || unit || getTranslations(lang).common.noAddressSaved;
}

export function getLatestVisitTimestamp(person: Person): string | null {
  if (person.visits.length === 0) return null;
  let latest = person.visits[0].timestamp;
  for (const v of person.visits) {
    if (v.timestamp > latest) latest = v.timestamp;
  }
  return latest;
}

export function formatDateTime(iso: string, lang: AppLanguage = 'en'): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(getLocale(lang), {
    month: 'short',
    day: 'numeric',
    year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeDate(
  iso: string | null,
  lang: AppLanguage = 'en'
): string {
  const t = getTranslations(lang).common;
  if (!iso) return t.never;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const diffMs = Date.now() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return t.justNow;
  if (diffMins < 60) return t.minutesAgo(diffMins);
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return t.hoursAgo(diffHours);
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return t.yesterday;
  if (diffDays < 30) return t.daysAgo(diffDays);
  return d.toLocaleDateString(getLocale(lang), {
    month: 'short',
    day: 'numeric',
    year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
}

export function toLocalDateTimeInputValue(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

export function fromLocalDateTimeInputValue(val: string): string {
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  return d.toISOString();
}
