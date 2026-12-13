// One row per sign-in. Login tokens carry the session id (sid) and are only accepted while
// the session exists and hasn't been revoked, so logging out ends the session on the server.
exports.up = async function (knex) {
  await knex.schema.createTable('user_session', (table) => {
    table.string('sid', 64).primary();
    table.string('peopleid', 32).notNullable()
      .references('peopleid').inTable('people').onDelete('CASCADE');
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('expires_at').notNullable();
    table.timestamp('revoked_at').nullable();
    table.string('user_agent', 255).nullable();
    table.index(['peopleid']);
    table.index(['expires_at']);
  });

  // Bearer tokens no longer need to be stored; clear the copies kept so far
  await knex('user_login').update({ auth_token: null });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('user_session');
};
