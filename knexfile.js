// Update with your config settings.
const path = require('path')
const config = require('./config')

/**
 * @type { Object.<string, import("knex").Knex.Config> }
 */
module.exports = {

  default: {
    client: 'mysql2',
    connection: {
      host:     config.DATABASE_HOST,
      database: config.DATABASE_NAME,
      user:     config.DATABASE_USER,
      password: config.DATABASE_PASSWORD,
      port: 3306
    },
    pool: {
      min: 0,
      max: 10
    },
    migrations: {
      directory: path.join(__dirname, './server/db/models/migrations'),
      tableName: 'knex_migrations'
    }
  },

};
