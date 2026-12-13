// Student records with no programme ("N/A"/empty batch) get it from their ID prefix,
// the same rule the profile save now uses (server/utils/profileRules.js).
// Existing non-empty values are never changed.
const MAPPING = [
  ['PGPSM', 'pgpsm'],
  ['PGP', 'pgp'],
  ['ABM', 'abm'],
  ['PHD', 'fpm'],
  ['FPM', 'fpm'],
  ['IEP', 'iep'],
];

const unset = (qb) => qb.whereNull('batch').orWhereIn('batch', ['N/A', 'NA', '0', '']);

exports.up = async function (knex) {
  // Longest prefix first, so PGPSM IDs never match the PGP rule
  for (const [prefix, batch] of MAPPING) {
    await knex('student')
      .where(unset)
      .andWhereRaw('UPPER(studentid) REGEXP ?', [`^${prefix}[0-9]`])
      .update({ batch, updated_at: new Date() });
  }
};

// Not reversible from the data alone; the IDs changed by this migration were saved to
// D:/Git/etrigan-backups/2026-11-06-batch-backfill-ids.json before it ran.
exports.down = async function () {};
