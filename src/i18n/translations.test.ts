import { describe, expect, it } from 'vitest';
import { getTranslations } from './translations';
import { formatRelativeDate, getPersonDisplayName } from '../utils/format';

describe('i18n English and Spanish translations', () => {
  it('provides localized status labels and tab names', () => {
    const en = getTranslations('en');
    const es = getTranslations('es');

    expect(en.tabs.people).toBe('People');
    expect(es.tabs.people).toBe('Personas');
    expect(en.status.not_home).toBe('Not Home');
    expect(es.status.not_home).toBe('No en casa');
  });

  it('localizes fallback display names and relative dates', () => {
    expect(
      getPersonDisplayName({ name: '', address: '', unit: '' }, 'en')
    ).toBe('Unnamed Contact');
    expect(
      getPersonDisplayName({ name: '', address: '', unit: '' }, 'es')
    ).toBe('Contacto sin nombre');

    expect(formatRelativeDate(null, 'en')).toBe('Never');
    expect(formatRelativeDate(null, 'es')).toBe('Nunca');
  });
});
