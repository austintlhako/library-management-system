import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when returned on time or early', () => {
    const dueDate = new Date('2026-12-10T12:00:00Z');
    const sameDayReturn = new Date('2026-12-10T18:30:00Z');
    const earlyReturn = new Date('2026-12-08T09:00:00Z');

    expect(calculateFine(dueDate, sameDayReturn, 2)).toBe(0);
    expect(calculateFine(dueDate, earlyReturn, 2)).toBe(0);
  });

  it('calculates the correct fine when returned late', () => {
    const dueDate = new Date('2026-12-10T12:00:00Z');
    const lateReturn = new Date('2026-12-14T09:00:00Z');

    expect(calculateFine(dueDate, lateReturn, 1.5)).toBe(6);
    expect(calculateFine(dueDate, lateReturn, 2.25)).toBe(9);
  });

  it('uses the default ratePerDay of 1.5 when omitted', () => {
    const dueDate = new Date('2026-12-01T00:00:00Z');
    const lateReturn = new Date('2026-12-04T00:00:00Z');

    expect(calculateFine(dueDate, lateReturn)).toBe(4.5);
  });

  it('throws an error for invalid dates or negative rates', () => {
    expect(() => calculateFine('invalid-date', new Date())).toThrow();
    expect(() =>
      calculateFine(new Date('2026-12-01'), new Date('2026-12-02'), -1),
    ).toThrow();
  });
});
