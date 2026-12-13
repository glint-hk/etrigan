/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
    await knex('team').insert({
        teamid: 'acom',
        teamname: 'Academic Committee',
        teamtype: 'committee',
        teamemail: 'acads.committee@iiml.ac.in',
        teamdesc: 'The Academic Committee works closely with the Academic Secretary and reports to the PGP Chairperson. It supports research, development, and implementation of academic initiatives and processes at IIM Lucknow.'
    }).onConflict('teamid').merge()

    const acomMembers = ['PGP41473', 'PGP42205', 'PGP42329', 'PGP42240', 'PGP42197', 'PGP42167']
    await knex('team_student').where('teamid', 'acom').delete()
    await knex('team_student').insert(acomMembers.map((studentid) => ({ teamid: 'acom', studentid })))

    await knex('team').where('teamid', 'cracktank').update({ teamtype: 'aig', updated_at: new Date() })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
    await knex('team_student').where('teamid', 'acom').delete()
    await knex('team').where('teamid', 'acom').delete()
    await knex('team').where('teamid', 'cracktank').update({ teamtype: 'club', updated_at: new Date() })
};
