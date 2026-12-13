// EAD improvements:
//  - SA Office record on the form: met the applicant, received date, IOM no. and date
//  - stage_since / reminded_at for the daily reminder emails
//  - students can withdraw a submitted form ('withdrawn' action)
//  - attachments (quotes, bills, certificate of genuineness, EOI) stored on disk, listed in ead_attachment
const PENDING = ['pending_secretary', 'pending_treasurer', 'pending_sa'];

exports.up = async function (knex) {
  await knex.schema.alterTable('ead_form', (table) => {
    table.timestamp('stage_since').nullable();   // when the form reached the step it is waiting at
    table.timestamp('reminded_at').nullable();   // last reminder sent for that step
    table.timestamp('sa_met_at').nullable();     // SA Office met the applicant in person
    table.string('sa_met_by', 255).nullable();
    table.timestamp('sa_received_at').nullable();
    table.string('sa_iom_no', 64).nullable();
    table.date('sa_iom_date').nullable();
    table.string('sa_record_by', 255).nullable(); // who last edited the IOM details
  });

  await knex.raw("ALTER TABLE ead_action MODIFY COLUMN action ENUM('submitted','approved','rejected','received','withdrawn') NOT NULL");

  // Forms already in the chain: count their wait from their last change
  await knex('ead_form').whereIn('status', PENDING).update({ stage_since: knex.ref('updated_at') });
  await knex.raw(`UPDATE ead_form f
    JOIN (SELECT form_id, MAX(created_at) AS at FROM ead_action WHERE action = 'received' GROUP BY form_id) a ON a.form_id = f.id
    SET f.sa_received_at = a.at`);

  await knex.schema.createTable('ead_attachment', (table) => {
    table.increments('id').primary();
    table.integer('form_id').unsigned().notNullable()
      .references('id').inTable('ead_form').onDelete('CASCADE');
    table.enum('kind', ['quote', 'bill', 'certificate', 'eoi', 'other']).notNullable();
    table.string('original_name', 255).notNullable();
    table.string('stored_name', 100).notNullable().unique(); // random name on disk
    table.string('mime', 100).notNullable();
    table.integer('size').unsigned().notNullable();
    table.string('uploaded_by', 32).nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.index(['form_id']);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('ead_attachment');
  await knex('ead_action').where('action', 'withdrawn').delete();
  await knex.raw("ALTER TABLE ead_action MODIFY COLUMN action ENUM('submitted','approved','rejected','received') NOT NULL");
  await knex.schema.alterTable('ead_form', (table) => {
    ['stage_since', 'reminded_at', 'sa_met_at', 'sa_met_by', 'sa_received_at', 'sa_iom_no', 'sa_iom_date', 'sa_record_by']
      .forEach((c) => table.dropColumn(c));
  });
};
