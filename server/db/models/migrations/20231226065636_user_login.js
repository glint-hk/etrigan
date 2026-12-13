const { Knex } = require("knex");

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('user_login', table => {
        table.string('peopleid', [16]).notNullable()
        table.foreign('peopleid').references('people.peopleid')
        table.string('password',[64]).notNullable()
        table.string('institute_email').unique()
        table.foreign('institute_email').references('people.institute_email')
        table.string('auth_token')
        table.timestamp('last_login').defaultTo(knex.fn.now())
        table.enu('login_type', ['password', 'oauth']).defaultTo('password')
        table.timestamps(true, true)
      })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTableIfExists('user_login')
};
