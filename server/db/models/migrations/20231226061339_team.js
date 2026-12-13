/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('team', table => {
        table.string('teamid', [16]).primary()
        table.string('teamname', [64]).notNullable()
        table.string('teamtype', [24]).notNullable()
        table.string('teamemail',[64]).notNullable()
        table.text('teamdesc')
        table.timestamps(true, true)
      })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTableIfExists('team')
};
