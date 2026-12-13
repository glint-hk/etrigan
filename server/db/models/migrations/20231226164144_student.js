/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('student', table => {
        table.string('studentid', [16]).notNullable().unique()
        table.foreign('studentid').references('people.peopleid')
        
        //dob
        table.date('official_dob').notNullable().defaultTo('1900-01-01')
        table.date('actual_dob').notNullable().defaultTo('1900-01-01').index()
        table.string('nickname',[32]).defaultTo('')

        //academics
        table.string('cat_score', [4]).notNullable().defaultTo ('0')
        table.string('tenth_cgpa', [4]).notNullable().defaultTo ('0')
        table.string('twelfth_cgpa', [4]).notNullable().defaultTo ('0')

        //grad details
        table.string('grad_degree', [32]).notNullable().defaultTo ('')
        table.string('grad_specialization', [32]).notNullable().defaultTo ('')
        table.string('grad_fieldofedu', [32]).notNullable().defaultTo('')
        table.string('grad_institute', [64]).notNullable().defaultTo ('')
        table.string('grad_location', [32]).notNullable().defaultTo ('')
        table.string('grad_start_month', [16]).defaultTo(null)
        table.string('grad_start_year', [4]).defaultTo(null)
        table.string('grad_end_month', [16]).defaultTo(null)
        table.string('grad_end_year', [4]).defaultTo(null)
        table.string('grad_duration', [4]).notNullable().defaultTo('0')
        table.string('grad_cgpa', [4]).notNullable().defaultTo ('0')
        table.string('grad_max_cgpa', [4]).notNullable().defaultTo ('0')

        //post grad details
        table.string('postgrad_degree', [32]).defaultTo(null)
        table.string('postgrad_specialization', [32]).defaultTo(null)
        table.string('postgrad_fieldofedu', [32]).defaultTo(null)
        table.string('postgrad_institute', [64]).defaultTo(null)
        table.string('postgrad_location', [32]).defaultTo(null)
        table.string('postgrad_start_month', [16]).defaultTo(null)
        table.string('postgrad_start_year', [4]).defaultTo(null)
        table.string('postgrad_end_month', [16]).defaultTo(null)
        table.string('postgrad_end_year', [4]).defaultTo(null)
        table.string('postgrad_duration', [4]).defaultTo(null)
        table.string('postgrad_cgpa', [4]).defaultTo(null)
        table.string('postgrad_max_cgpa', [4]).defaultTo(null)

        //acads, additional info
        table.string('acads_additional_info', [64]).defaultTo(null)
        table.string('certification', [32]).defaultTo(null)
        table.string('certification_other', [64]).defaultTo(null)

        //iiml details
        table.string('batch',[16]).notNullable().defaultTo('NA')
        table.string('iiml_room', [8]).notNullable().defaultTo ('')
        table.text('linkedinurl')
        table.string('personal_page').defaultTo('NA')
        table.string('status_msg',[64]).defaultTo('NA')
        table.string('iiml_emergency_contact_name',[48]).notNullable().defaultTo('')
        table.string('iiml_emergency_contact_number',[32]).notNullable().defaultTo('')

        //stex
        table.string('stex_univ', [64]).notNullable().defaultTo('NA')

        //specialization
        table.string('specialization1', [16]).notNullable().defaultTo('NA')
        table.string('specialization2', [16]).notNullable().defaultTo('NA')
        table.string('specialization3', [16]).notNullable().defaultTo('NA')
        table.string('area_of_interest', [16]).notNullable().defaultTo('NA')

        //summers
        table.string('summers_company', [32]).notNullable().defaultTo('NA')
        table.string('summers_functional_area', [32]).notNullable().defaultTo('NA')
        table.string('summers_designation', [32]).notNullable().defaultTo('NA')

        //Finals
        table.string('finals_company', [32]).notNullable().defaultTo('NA')
        table.string('finals_functional_area', [32]).notNullable().defaultTo('NA')
        table.string('finals_designation', [32]).notNullable().defaultTo('NA')
        
        //Address
        table.text('personal_emergency_contact_number',[32]).notNullable().defaultTo('')
        table.text('address', ['longtext']).defaultTo('')
        table.string('city', [16]).defaultTo('')
        table.string('pincode', [6]).defaultTo('')
        table.string('state', [32]).defaultTo('')
        table.string('country', [16]).defaultTo('India')

        table.timestamps(true, true)
      })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTableIfExists('student')
};
