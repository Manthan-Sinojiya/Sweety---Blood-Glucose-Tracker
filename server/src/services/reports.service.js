// src/services/reports.service.js
const readingRepo = require('../repositories/reading.repository');
const {
  todayString,
  dailyRange,
  monthToDateRange,
  previousMonthRange,
} = require('../utils/date');

async function aggregateRange(userId, from, to) {
  const row = await readingRepo.aggregateByRange(userId, from, to);
  return {
    count: row.count,
    highest: row.highest !== null ? Number(row.highest) : null,
    lowest: row.lowest !== null ? Number(row.lowest) : null,
    average: row.average !== null ? Number(row.average) : null,
  };
}

async function buildReports(userId, dateStr) {
  const date = dateStr && dateStr <= todayString() ? dateStr : todayString();

  const daily = dailyRange(date);
  const mtd = monthToDateRange(date);
  const prevMonth = previousMonthRange(date);

  const [dailyAgg, mtdAgg, prevAgg, dailyReadings] = await Promise.all([
    aggregateRange(userId, daily.from, daily.to),
    aggregateRange(userId, mtd.from, mtd.to),
    aggregateRange(userId, prevMonth.from, prevMonth.to),
    readingRepo.findByUserAndDate(userId, date),
  ]);

  return {
    daily: { ...daily, ...dailyAgg, readings: dailyReadings },
    monthToDate: { ...mtd, ...mtdAgg },
    previousMonth: { ...prevMonth, ...prevAgg },
  };
}

module.exports = { buildReports };
