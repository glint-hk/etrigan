/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('professor', table => {
        table.string('profid', [16]).notNullable().unique()
        table.foreign('profid').references('people.peopleid')
        table.string('designation', [32]).defaultTo('NA')
        table.string('department', [32]).defaultTo('NA')
        table.text('teaching').defaultTo('NA')
        table.text('linkedinurl')
        table.timestamps(true, true)
      })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTableIfExists('professor')
};
