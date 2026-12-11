const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function calculateFine(
  dueDate: Date | string,
  returnDate: Date | string,
  ratePerDay = 1.5,
): number {
  const due = dueDate instanceof Date ? dueDate : new Date(dueDate);
  const returned =
    returnDate instanceof Date ? returnDate : new Date(returnDate);

  if (Number.isNaN(due.getTime()) || Number.isNaN(returned.getTime())) {
    throw new Error('Invalid dueDate or returnDate provided to calculateFine');
  }

  if (ratePerDay < 0) {
    throw new Error('ratePerDay must be non-negative');
  }

  const dueUtcDay = Date.UTC(
    due.getUTCFullYear(),
    due.getUTCMonth(),
    due.getUTCDate(),
  );
  const returnUtcDay = Date.UTC(
    returned.getUTCFullYear(),
    returned.getUTCMonth(),
    returned.getUTCDate(),
  );

  const diffDays = Math.floor((returnUtcDay - dueUtcDay) / MS_PER_DAY);

  if (diffDays <= 0) {
    return 0;
  }

  return Number((diffDays * ratePerDay).toFixed(2));
}
