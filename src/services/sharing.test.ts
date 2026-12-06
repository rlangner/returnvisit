import { describe, expect, it } from 'vitest';
import type { Person } from '../types/models';
import {
  analyzeImport,
  applySmartMerge,
  parseImportJson,
  serializeExportPayload,
} from './sharing';

function makePerson(overrides: Partial<Person> = {}): Person {
  return {
    id: 'person-1',
    name: 'Alex Rivera',
    address: '100 Main St',
    unit: 'Apt 2',
    location: { lat: 37.7749, lng: -122.4194 },
    description: 'Friendly neighbor',
    status: 'interested',
    bestTimeToVisit: 'Saturday morning',
    visits: [
      {
        id: 'visit-1',
        timestamp: '2026-12-01T15:00:00.000Z',
        type: 'visit',
        notes: 'Initial conversation',
        nextTopic: 'Follow-up article',
      },
    ],
    createdAt: '2026-12-01T15:00:00.000Z',
    updatedAt: '2026-12-01T15:00:00.000Z',
    ...overrides,
  };
}

describe('JSON sharing & Smart Merge', () => {
  it('round-trips exported JSON cleanly', () => {
    const alice = makePerson();
    const raw = serializeExportPayload([alice], 'single');
    const parsed = parseImportJson(raw);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.scope).toBe('single');
      expect(parsed.records).toHaveLength(1);
      expect(parsed.records[0].name).toBe('Alex Rivera');
    }
  });

  it('rejects malformed or empty JSON gracefully', () => {
    expect(parseImportJson('').ok).toBe(false);
    expect(parseImportJson('{bad json').ok).toBe(false);
    expect(parseImportJson('{"hello": "world"}').ok).toBe(false);
  });

  it('previews and smart-merges visits without duplicating or wiping fields', () => {
    const existing = [makePerson()];

    const incomingUpdatedSameAddress = makePerson({
      id: 'different-id-from-partner',
      name: '', // Partner didn't fill name; should not wipe Alex Rivera
      address: '100 Main St.',
      unit: 'apt 2',
      status: 'follow_up',
      updatedAt: '2026-12-05T18:00:00.000Z',
      visits: [
        {
          id: 'visit-1',
          timestamp: '2026-12-01T15:00:00.000Z',
          type: 'visit',
          notes: 'Initial conversation',
          nextTopic: 'Follow-up article',
        },
        {
          id: 'visit-2',
          timestamp: '2026-12-05T18:00:00.000Z',
          type: 'visit',
          notes: 'Great second discussion',
          nextTopic: 'Share summary',
        },
      ],
    });

    const incomingNewPerson = makePerson({
      id: 'person-2',
      name: 'Jordan Lee',
      address: '205 Elm St',
      unit: '',
      location: { lat: 37.779, lng: -122.415 },
    });

    const preview = analyzeImport(existing, [
      incomingUpdatedSameAddress,
      incomingNewPerson,
    ]);
    expect(preview.newPeopleCount).toBe(1);
    expect(preview.matchedPeopleCount).toBe(1);
    expect(preview.newVisitsOnExistingCount).toBe(1);

    const merged = applySmartMerge(existing, [
      incomingUpdatedSameAddress,
      incomingNewPerson,
    ]);

    expect(merged).toHaveLength(2);
    const alex = merged.find((p) => p.id === 'person-1')!;
    expect(alex.name).toBe('Alex Rivera'); // Preserved existing non-empty name
    expect(alex.status).toBe('follow_up'); // Updated from newer record
    expect(alex.visits).toHaveLength(2);
    expect(alex.visits[0].id).toBe('visit-2'); // Newest first
  });
});
