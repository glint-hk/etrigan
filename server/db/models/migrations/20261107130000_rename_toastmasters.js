// Toastmasters is now called The Orators Circle. The team ID ("toastmasters") stays the same,
// so memberships, links and images keep working; only the visible name and description change.
// The CCA's mailbox (toastmasters@iiml.ac.in) is a real address and is left as it is.
const OLD_NAME = 'Toastmasters';
const NEW_NAME = 'The Orators Circle';

exports.up = async function (knex) {
  const team = await knex('team').where('teamid', 'toastmasters').first();
  if (!team) return;
  const desc = (team.teamdesc || '')
    .replace(/The IIM Lucknow Toastmasters Club/g, 'The Orators Circle of IIM Lucknow')
    .replace(/Toastmasters Club/g, 'The Orators Circle')
    .replace(/Toastmasters/g, 'The Orators Circle');
  await knex('team').where('teamid', 'toastmasters').update({ teamname: NEW_NAME, teamdesc: desc, updated_at: new Date() });
  await knex('ead_form').where('teamid', 'toastmasters').update({ committee_name: NEW_NAME });
};

exports.down = async function (knex) {
  const team = await knex('team').where('teamid', 'toastmasters').first();
  if (!team) return;
  const desc = (team.teamdesc || '').replace(/The Orators Circle of IIM Lucknow/g, 'The IIM Lucknow Toastmasters Club');
  await knex('team').where('teamid', 'toastmasters').update({ teamname: OLD_NAME, teamdesc: desc, updated_at: new Date() });
  await knex('ead_form').where('teamid', 'toastmasters').update({ committee_name: OLD_NAME });
};
