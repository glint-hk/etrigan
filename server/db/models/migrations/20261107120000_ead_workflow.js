// EAD approval workflow: student -> secretary of the CCA -> Treasurer -> SA Office.
//
// ead_office     Etrigan accounts for the council role mailboxes (secy.*@iiml.ac.in,
//                council@) and the SA Office. Their logins are normal Google sign-ins.
// cca_secretary  which council position each CCA's EADs go to
// ead_action     every step of every form (submitted / approved / rejected / received),
//                with who acted, on behalf of whom, and their comment
exports.up = async function (knex) {
  await knex.schema.createTable('ead_office', (table) => {
    table.string('email', 255).primary();
    table.string('peopleid', 32).notNullable().unique()
      .references('peopleid').inTable('people').onDelete('CASCADE');
    table.enum('role', ['council', 'sa_office']).notNullable();
    // Council: 'President', 'Treasurer', 'Academic Secretary', ..., or 'Student Council'
    // for the shared council@ mailbox. SA Office: 'Student Affairs Office' or 'Chairperson, Student Affairs'.
    table.string('position', 64).notNullable();
    table.string('holder_name', 255).nullable(); // person currently holding the position, for the printed form
    table.boolean('active').notNullable().defaultTo(true);
    table.timestamps(true, true);
    table.index(['role', 'position']);
  });

  await knex.schema.createTable('cca_secretary', (table) => {
    table.string('teamid', 16).primary()
      .references('teamid').inTable('team').onDelete('CASCADE');
    table.string('position', 64).notNullable();
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
  });

  // No EAD forms have been saved yet, so the status column can be redefined freely
  await knex.schema.alterTable('ead_form', (table) => {
    table.dropColumn('status');
  });
  await knex.schema.alterTable('ead_form', (table) => {
    // draft -> pending_secretary -> pending_treasurer -> pending_sa -> received; any step can send it to 'rejected'
    table.string('status', 24).notNullable().defaultTo('draft');
    table.string('teamid', 16).nullable().references('teamid').inTable('team').onDelete('SET NULL');
    table.string('secretary_position', 64).nullable(); // fixed when the form is submitted
    table.timestamp('submitted_at').nullable();
    table.index(['status', 'secretary_position']);
  });

  await knex.schema.createTable('ead_action', (table) => {
    table.increments('id').primary();
    table.integer('form_id').unsigned().notNullable()
      .references('id').inTable('ead_form').onDelete('CASCADE');
    table.enum('step', ['student', 'secretary', 'treasurer', 'sa_office']).notNullable();
    table.enum('action', ['submitted', 'approved', 'rejected', 'received']).notNullable();
    table.string('actor_peopleid', 32).nullable();
    table.string('actor_email', 255).nullable();
    table.string('actor_name', 255).nullable();
    table.string('actor_position', 64).nullable();
    table.string('on_behalf_of', 64).nullable(); // set when someone acts for an unavailable secretary/treasurer
    table.text('comment').nullable();
    table.string('data_hash', 64).nullable(); // what exactly was approved
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.index(['form_id', 'id']);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('ead_action');
  await knex.schema.alterTable('ead_form', (table) => {
    table.dropForeign(['teamid']);
    table.dropIndex(['status', 'secretary_position']);
    table.dropColumn('teamid');
    table.dropColumn('secretary_position');
    table.dropColumn('submitted_at');
    table.dropColumn('status');
  });
  await knex.schema.alterTable('ead_form', (table) => {
    table.enum('status', ['draft', 'submitted', 'approved', 'rejected']).notNullable().defaultTo('draft');
  });
  await knex.schema.dropTableIfExists('cca_secretary');
  await knex.schema.dropTableIfExists('ead_office');
};
