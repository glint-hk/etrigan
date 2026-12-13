// Club Oculus, Earth and the ShARE chapter no longer exist (confirmed by Team SynapsE, Nov 2026).
// None of them has members. Their records are kept below so `migrate:rollback` can restore them.
const REMOVED = [
  { teamid: 'earth', teamname: 'Earth', teamtype: 'club', teamemail: 'earth@iiml.ac.in', teamdesc: "EARTH- The Environment Club is founded with the aim of promoting and building awareness of the environment and sustainability among students and encouraging green initiatives both on and off campus and inspiring future generations of environmentally conscious leaders. We're working on a number of fronts to make the IIM Lucknow campus completely carbon-neutral.", created_at: '2024-07-04 00:31:04', updated_at: '2024-07-04 00:31:04' },
  { teamid: 'oculus', teamname: 'Club Oculus', teamtype: 'club', teamemail: 'oculus@iiml.ac.in', teamdesc: 'Oculus is the Travel and adventure club of IIM Lucknow. Our mission is to help students discover and build their adventurous spirit to rejuvenate and build a strong morale towards life ahead. We engage, assist and work with the IIM L community members to organise events related to travel and adventure activities which will help them discover themselves, reduce stress, increase their happiness and over all wellbeing.', created_at: '2024-07-04 00:31:04', updated_at: '2024-07-04 00:31:04' },
  { teamid: 'share', teamname: 'Share IIM Lucknow Chapter', teamtype: 'club', teamemail: 'share@iiml.ac.in', teamdesc: 'To build socially responsible leaders who believe in the Do Good, Do Well motto.', created_at: '2024-07-04 00:31:04', updated_at: '2024-07-04 00:31:04' },
];
const IDS = REMOVED.map((t) => t.teamid);

exports.up = async function (knex) {
  const members = await knex('team_student').whereIn('teamid', IDS).count('* as n').first();
  if (Number(members.n) > 0) throw new Error(`These CCAs still have ${members.n} member(s); not removing them`);
  await knex('cca_secretary').whereIn('teamid', IDS).delete();
  await knex('team').whereIn('teamid', IDS).delete();
};

exports.down = async function (knex) {
  for (const t of REMOVED) {
    if (!(await knex('team').where('teamid', t.teamid).first())) await knex('team').insert(t);
  }
};
