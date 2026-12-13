/**
 * Digital EAD forms (Event/Activity Approval cum Advance, and Reimbursement of Bills).
 * The form body is stored as JSON in `data`; the columns alongside it exist for listing/filtering.
 *
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('ead_form', table => {
        table.increments('id').primary()
        table.enu('form_type', ['approval', 'reimbursement']).notNullable()
        table.string('peopleid', [16]).notNullable()
        table.foreign('peopleid').references('people.peopleid')
        table.string('committee_name').notNullable().defaultTo('')
        table.string('event_name').notNullable()
        table.decimal('total_amount', 12, 2).notNullable().defaultTo(0)
        table.enu('status', ['draft', 'submitted', 'approved', 'rejected']).notNullable().defaultTo('draft')
        // For a reimbursement: the approval form it settles (optional)
        table.integer('approval_form_id').unsigned().nullable()
        table.foreign('approval_form_id').references('ead_form.id').onDelete('SET NULL')
        table.text('data', 'longtext').notNullable()
        table.timestamps(true, true)
        table.index(['peopleid', 'updated_at'])
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTableIfExists('ead_form')
};
