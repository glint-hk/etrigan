/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('electives', table => {
        table.increments('id').primary()
        table.enu('term', ['term 4','term 5','term 6']).notNullable()
        table.string('elective').notNullable().defaultTo('')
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
