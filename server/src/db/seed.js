// src/db/seed.js – Idempotent demo seed
// Creates demo@sweety.com / Demo@123 and ~45 days of readings.
require('dotenv').config({ path: `${__dirname}/../../.env` });
// Also try one level up in case CWD differs
require('dotenv').config({ path: `${__dirname}/../../../.env` });

const bcrypt = require('bcrypt');
const pool = require('../config/db');

const DEMO_EMAIL = 'demo@sweety.com';
const DEMO_PASS  = 'Demo@123';
const DEMO_NAME  = 'Demo User';

const SLOTS = ['morning', 'after_breakfast', 'after_lunch', 'after_dinner'];

/** Returns "YYYY-MM-DD" for `daysAgo` days before today. */
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

/** Random integer in [min, max]. */
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function seed() {
  console.log('🌱 Starting seed...');

  // ── Upsert demo user ──────────────────────────────────────────────────────
  const hash = await bcrypt.hash(DEMO_PASS, 12);
  const userResult = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    [DEMO_NAME, DEMO_EMAIL, hash],
  );
  const userId = userResult.rows[0].id;
  console.log(`  ✓ Demo user id=${userId} (${DEMO_EMAIL})`);

  // ── Generate 45 days of readings ─────────────────────────────────────────
  let inserted = 0;
  let skipped  = 0;

  for (let day = 1; day <= 45; day++) {
    const date = daysAgo(day);

    // Some days have fewer than 4 readings (randomly skip 0–2 slots)
    const numSlots = day % 5 === 0 ? randInt(1, 2) : randInt(2, 4);
    const daySlots = SLOTS.slice(0, numSlots);

    for (const slot of daySlots) {
      // Realistic glucose ranges per slot
      const ranges = {
        morning:          [70,  110],
        after_breakfast:  [110, 180],
        after_lunch:      [100, 170],
        after_dinner:     [100, 160],
      };
      const [lo, hi] = ranges[slot];
      const value = randInt(lo, hi);

      try {
        await pool.query(
          `INSERT INTO readings (user_id, reading_date, slot, value)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (user_id, reading_date, slot) DO NOTHING`,
          [userId, date, slot, value],
        );
        inserted++;
      } catch {
        skipped++;
      }
    }
  }

  console.log(`  ✓ Readings: ${inserted} inserted, ${skipped} skipped`);
  console.log('🍬 Seed complete!');
  console.log(`\nDemo credentials:\n  Email:    ${DEMO_EMAIL}\n  Password: ${DEMO_PASS}`);
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
