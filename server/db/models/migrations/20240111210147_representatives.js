/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('representatives', table => {
        table.string('studentid', [16]).notNullable().unique()
        table.foreign('studentid').references('student.studentid')
        table.enu('rep_type', ['HR','Student Council', 'Senate', 'CR', 'Elective representative']).notNullable()
        table.string('rep_position').notNullable().defaultTo('NA')
        table.timestamps(true, true)
      })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTableIfExists('representatives')
};
