import type {
  ExportScope,
  GeoPoint,
  Person,
  PersonStatus,
  ReturnVisitExportFile,
  Visit,
  VisitType,
} from '../types/models';
import { generateId } from '../utils/format';
import { haversineMeters, isValidLatLng } from '../utils/geo';

const VALID_STATUSES: PersonStatus[] = [
  'interested',
  'follow_up',
  'not_home',
  'archived',
];

const VALID_VISIT_TYPES: VisitType[] = ['visit', 'not_home'];

export function createExportPayload(
  records: Person[],
  scope: ExportScope
): ReturnVisitExportFile {
  return {
    schema: 'return-visit',
    version: 1,
    exportedAt: new Date().toISOString(),
    scope,
    records,
  };
}

export function serializeExportPayload(
  records: Person[],
  scope: ExportScope
): string {
  return JSON.stringify(createExportPayload(records, scope), null, 2);
}

function sanitizeVisit(raw: unknown): Visit | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const timestamp =
    typeof obj.timestamp === 'string' && !Number.isNaN(Date.parse(obj.timestamp))
      ? new Date(obj.timestamp).toISOString()
      : new Date().toISOString();

  const type: VisitType = VALID_VISIT_TYPES.includes(obj.type as VisitType)
    ? (obj.type as VisitType)
    : 'visit';

  return {
    id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : generateId(),
    timestamp,
    type,
    notes: typeof obj.notes === 'string' ? obj.notes : '',
    nextTopic: typeof obj.nextTopic === 'string' ? obj.nextTopic : '',
  };
}

function sanitizeLocation(raw: unknown): GeoPoint | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const lat = Number(obj.lat);
  const lng = Number(obj.lng);
  if (!isValidLatLng(lat, lng)) return null;
  return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
}

function sanitizePerson(raw: unknown): Person | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const now = new Date().toISOString();

  const name = typeof obj.name === 'string' ? obj.name.trim() : '';
  const address = typeof obj.address === 'string' ? obj.address.trim() : '';
  const unit = typeof obj.unit === 'string' ? obj.unit.trim() : '';
  const description = typeof obj.description === 'string' ? obj.description : '';
  const bestTimeToVisit =
    typeof obj.bestTimeToVisit === 'string' ? obj.bestTimeToVisit.trim() : '';

  const location = sanitizeLocation(obj.location);

  // Require at least one identifying piece of data
  if (!name && !address && !location && !description.trim()) {
    return null;
  }

  const status: PersonStatus = VALID_STATUSES.includes(obj.status as PersonStatus)
    ? (obj.status as PersonStatus)
    : 'interested';

  const rawVisits = Array.isArray(obj.visits) ? obj.visits : [];
  const visits = rawVisits
    .map(sanitizeVisit)
    .filter((v): v is Visit => v !== null)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const createdAt =
    typeof obj.createdAt === 'string' && !Number.isNaN(Date.parse(obj.createdAt))
      ? new Date(obj.createdAt).toISOString()
      : now;
  const updatedAt =
    typeof obj.updatedAt === 'string' && !Number.isNaN(Date.parse(obj.updatedAt))
      ? new Date(obj.updatedAt).toISOString()
      : createdAt;

  return {
    id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : generateId(),
    name,
    address,
    unit,
    location,
    description,
    status,
    bestTimeToVisit,
    visits,
    createdAt,
    updatedAt,
  };
}

export type ParseImportResult =
  | {
      ok: true;
      records: Person[];
      scope: ExportScope;
      exportedAt: string | null;
      warnings: string[];
    }
  | {
      ok: false;
      error: string;
    };

export function parseImportJson(rawText: string): ParseImportResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: 'The JSON input is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      error: 'Invalid JSON format. Make sure the entire JSON file or message was copied.',
    };
  }

  const warnings: string[] = [];
  let rawRecords: unknown[] = [];
  let scope: ExportScope = 'batch';
  let exportedAt: string | null = null;

  if (Array.isArray(parsed)) {
    rawRecords = parsed;
    scope = parsed.length === 1 ? 'single' : 'batch';
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.records)) {
      rawRecords = obj.records;
      if (obj.scope === 'single' || obj.scope === 'batch' || obj.scope === 'full') {
        scope = obj.scope;
      } else {
        scope = rawRecords.length === 1 ? 'single' : 'batch';
      }
      if (typeof obj.exportedAt === 'string') {
        exportedAt = obj.exportedAt;
      }
    } else if ('address' in obj || 'name' in obj || 'location' in obj || 'visits' in obj) {
      rawRecords = [obj];
      scope = 'single';
    } else {
      return {
        ok: false,
        error: 'Unrecognized Return Visit JSON structure (missing records list).',
      };
    }
  } else {
    return { ok: false, error: 'JSON root must be an object or array of records.' };
  }

  const records: Person[] = [];
  let skipped = 0;
  for (const item of rawRecords) {
    const sanitized = sanitizePerson(item);
    if (sanitized) {
      records.push(sanitized);
    } else {
      skipped += 1;
    }
  }

  if (skipped > 0) {
    warnings.push(`Skipped ${skipped} invalid or empty record${skipped === 1 ? '' : 's'}.`);
  }

  if (records.length === 0) {
    return { ok: false, error: 'No valid person records were found in this JSON.' };
  }

  return { ok: true, records, scope, exportedAt, warnings };
}

function normalizeText(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function findMatchingExisting(existing: Person[], incoming: Person): Person | null {
  const byId = existing.find((p) => p.id === incoming.id);
  if (byId) return byId;

  const incomingAddr = normalizeText(incoming.address);
  const incomingUnit = normalizeText(incoming.unit);
  if (incomingAddr) {
    const byAddr = existing.find(
      (p) =>
        normalizeText(p.address) === incomingAddr &&
        normalizeText(p.unit) === incomingUnit
    );
    if (byAddr) return byAddr;
  }

  const incomingName = normalizeText(incoming.name);
  if (incoming.location && incomingName) {
    const byGeoAndName = existing.find(
      (p) =>
        p.location &&
        normalizeText(p.name) === incomingName &&
        haversineMeters(p.location, incoming.location!) <= 15
    );
    if (byGeoAndName) return byGeoAndName;
  }

  return null;
}

function mergeVisits(existingVisits: Visit[], incomingVisits: Visit[]): {
  merged: Visit[];
  addedCount: number;
} {
  const byId = new Map<string, Visit>();
  const signatures = new Set<string>();

  const sigOf = (v: Visit) => `${v.timestamp}|${v.type}|${v.notes.trim()}`;

  for (const v of existingVisits) {
    byId.set(v.id, v);
    signatures.add(sigOf(v));
  }

  let addedCount = 0;
  for (const v of incomingVisits) {
    if (byId.has(v.id)) {
      const prev = byId.get(v.id)!;
      // Preserve richer notes if incoming has additional detail
      if (!prev.notes && v.notes) {
        byId.set(v.id, { ...prev, notes: v.notes, nextTopic: prev.nextTopic || v.nextTopic });
      }
      continue;
    }
    const sig = sigOf(v);
    if (signatures.has(sig)) continue;
    byId.set(v.id, v);
    signatures.add(sig);
    addedCount += 1;
  }

  const merged = Array.from(byId.values()).sort((a, b) =>
    b.timestamp.localeCompare(a.timestamp)
  );
  return { merged, addedCount };
}

export interface ImportPreviewItem {
  incoming: Person;
  matchedExisting: Person | null;
  newVisitsCount: number;
}

export interface ImportPreview {
  totalIncoming: number;
  newPeopleCount: number;
  matchedPeopleCount: number;
  newVisitsOnExistingCount: number;
  items: ImportPreviewItem[];
}

export function analyzeImport(existing: Person[], incoming: Person[]): ImportPreview {
  let newPeopleCount = 0;
  let matchedPeopleCount = 0;
  let newVisitsOnExistingCount = 0;

  const items: ImportPreviewItem[] = incoming.map((inc) => {
    const matched = findMatchingExisting(existing, inc);
    if (!matched) {
      newPeopleCount += 1;
      return {
        incoming: inc,
        matchedExisting: null,
        newVisitsCount: inc.visits.length,
      };
    }
    matchedPeopleCount += 1;
    const { addedCount } = mergeVisits(matched.visits, inc.visits);
    newVisitsOnExistingCount += addedCount;
    return {
      incoming: inc,
      matchedExisting: matched,
      newVisitsCount: addedCount,
    };
  });

  return {
    totalIncoming: incoming.length,
    newPeopleCount,
    matchedPeopleCount,
    newVisitsOnExistingCount,
    items,
  };
}

export function applySmartMerge(existing: Person[], incoming: Person[]): Person[] {
  const result = existing.map((p) => ({ ...p, visits: [...p.visits] }));

  for (const inc of incoming) {
    const match = findMatchingExisting(result, inc);
    if (!match) {
      result.push(inc);
      continue;
    }

    const incomingIsNewer = inc.updatedAt >= match.updatedAt;
    const pick = (a: string, b: string) => {
      if (incomingIsNewer) return b.trim() ? b : a;
      return a.trim() ? a : b;
    };

    const { merged: mergedVisits } = mergeVisits(match.visits, inc.visits);

    const updated: Person = {
      ...match,
      name: pick(match.name, inc.name),
      address: pick(match.address, inc.address),
      unit: pick(match.unit, inc.unit),
      location: incomingIsNewer
        ? inc.location ?? match.location
        : match.location ?? inc.location,
      description: pick(match.description, inc.description),
      bestTimeToVisit: pick(match.bestTimeToVisit, inc.bestTimeToVisit),
      status: incomingIsNewer ? inc.status : match.status,
      visits: mergedVisits,
      createdAt: match.createdAt <= inc.createdAt ? match.createdAt : inc.createdAt,
      updatedAt: match.updatedAt >= inc.updatedAt ? match.updatedAt : inc.updatedAt,
    };

    const idx = result.findIndex((p) => p.id === match.id);
    if (idx !== -1) {
      result[idx] = updated;
    }
  }

  return result.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function buildFilename(records: Person[], scope: ExportScope): string {
  const datePart = new Date().toISOString().slice(0, 10);
  if (scope === 'single' && records.length === 1) {
    const slug = (records[0].name || records[0].address || 'contact')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 28);
    return `return-visit-${slug || 'contact'}-${datePart}.json`;
  }
  if (scope === 'full') {
    return `return-visit-backup-${datePart}.json`;
  }
  return `return-visit-shared-${records.length}-${datePart}.json`;
}

export async function shareRecordsAsJson(
  records: Person[],
  scope: ExportScope
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const json = serializeExportPayload(records, scope);
  const filename = buildFilename(records, scope);
  const file = new File([json], filename, { type: 'application/json' });

  const title =
    scope === 'single' && records.length === 1
      ? `Return Visit: ${records[0].name || records[0].address || 'Contact'}`
      : `Return Visit (${records.length} ${records.length === 1 ? 'record' : 'records'})`;

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function'
  ) {
    try {
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title,
          text: `Return Visit JSON (${records.length} ${
            records.length === 1 ? 'record' : 'records'
          })`,
        });
        return 'shared';
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to file download if Web Share rejects
    }
  }

  // Fallback: direct JSON download
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}

export async function copyRecordsJsonToClipboard(
  records: Person[],
  scope: ExportScope
): Promise<boolean> {
  const json = serializeExportPayload(records, scope);
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(json);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = json;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}
