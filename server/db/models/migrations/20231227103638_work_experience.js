/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('work_experience', table => {
        table.string('studentid', [16]).notNullable()
        table.foreign('studentid').references('student.studentid')
        //previous work ex
        table.string('industry', [32]).defaultTo('NA')
        table.string('company', [64]).defaultTo('NA')
        table.string('functional_area', [32]).defaultTo('NA')
        table.string('designation', [32]).defaultTo('NA')
        table.integer('duration_months').defaultTo(0)
        table.text('awards').defaultTo('')
        table.date('from_date')
        table.date('to_date')
        table.timestamps(true, true)
      })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTableIfExists('work_experience')
};
