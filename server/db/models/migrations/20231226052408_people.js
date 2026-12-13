/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('people', table => {
    table.string('peopleid', [16]).primary()
    table.string('type', [32]).notNullable()
    table.string('firstname').notNullable()
    table.string('middlename').defaultTo('')
    table.string('lastname').defaultTo('')
    table.string('gender',[8]).notNullable()
    table.string('institute_email').notNullable().unique()
    table.string('personal_email').notNullable().unique()
    table.text('about_me', 'long')
    table.enu('marital_status', ['single', 'married']).notNullable().defaultTo('single')
    table.string('mobile_number',[20]).notNullable()
    table.timestamps(true, true)
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTableIfExists('people')
};
