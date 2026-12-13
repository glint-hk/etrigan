/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('search_history', table => {
        table.increments('id').primary()
        table.string('searchid', [16])
        table.foreign('searchid').references('people.peopleid')
        table.timestamps(true, true)
      })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTableIfExists('search_history')
};
