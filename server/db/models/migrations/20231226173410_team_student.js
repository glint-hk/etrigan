/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('team_student', table => {
        table.increments('id').primary()
        table.string('teamid', [16])
        table.string('studentid', [16])
        table.foreign('teamid').references('team.teamid')
        table.foreign('studentid').references('student.studentid')
        table.timestamps(true, true)
      })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTableIfExists('team_student')
};
