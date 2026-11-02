import { add, diffBetweenDates, isAfter, msToDays, msToHours } from '@almLib/utils/widgets/dates';

const T0 = Date.UTC(2024, 0, 15, 12, 0, 0);

describe('add', () => {
  it('add_noUnit_addsMilliseconds', () => {
    expect(add(T0, 3600000).getTime()).toBe(T0 + 3600000);
  });

  it('add_dayUnit_multipliesByOneDay', () => {
    expect(add(T0, 3, 'd').getTime()).toBe(T0 + 3 * 86400000);
  });

  it('add_unknownUnit_treatedAsMilliseconds', () => {
    expect(add(T0, 5, 'h').getTime()).toBe(T0 + 5);
  });

  it('add_acceptsIsoStringAndDateInputs', () => {
    expect(add('2024-01-15T12:00:00Z', 1000).toISOString()).toBe('2024-01-15T12:00:01.000Z');
    expect(add(new Date(T0), -1000).toISOString()).toBe('2024-01-15T11:59:59.000Z');
  });

  it('add_doesNotMutateDateInput', () => {
    const d = new Date(T0);
    add(d, 1, 'd');
    expect(d.getTime()).toBe(T0);
  });
});

describe('diffBetweenDates', () => {
  const later = T0 + 2 * 86400000 + 5 * 3600000 + 1234;

  it('diffBetweenDates_noUnit_returnsMillisecondsDate2MinusDate1', () => {
    expect(diffBetweenDates(T0, later)).toBe(2 * 86400000 + 5 * 3600000 + 1234);
    expect(diffBetweenDates(later, T0)).toBe(-(2 * 86400000 + 5 * 3600000 + 1234));
  });

  it('diffBetweenDates_hours_flooredWholeHours', () => {
    expect(diffBetweenDates(T0, later, 'h')).toBe(53);
  });

  it('diffBetweenDates_days_flooredWholeDays', () => {
    expect(diffBetweenDates(T0, later, 'd')).toBe(2);
  });

  it('diffBetweenDates_unknownUnit_returnsMilliseconds', () => {
    expect(diffBetweenDates(T0, T0 + 42, 'x')).toBe(42);
  });

  it('diffBetweenDates_acceptsStrings', () => {
    expect(diffBetweenDates('2024-01-15T00:00:00Z', '2024-01-16T06:00:00Z', 'h')).toBe(30);
  });
});

describe('msToDays / msToHours', () => {
  it('msToDays_flooring', () => {
    expect(msToDays(86400000 - 1)).toBe(0);
    expect(msToDays(86400000)).toBe(1);
    expect(msToDays(172800000 + 999)).toBe(2);
  });

  it('msToHours_flooring', () => {
    expect(msToHours(3600000 - 1)).toBe(0);
    expect(msToHours(3600000)).toBe(1);
    expect(msToHours(7200000 + 999)).toBe(2);
  });
});

describe('isAfter', () => {
  it('isAfter_strictlyGreater', () => {
    expect(isAfter(T0 + 1, T0)).toBe(true);
    expect(isAfter(T0, T0 + 1)).toBe(false);
    expect(isAfter(T0, T0)).toBe(false);
  });

  it('isAfter_acceptsStringsAndDates', () => {
    expect(isAfter('2024-01-16T00:00:00Z', new Date('2024-01-15T00:00:00Z'))).toBe(true);
  });
});
