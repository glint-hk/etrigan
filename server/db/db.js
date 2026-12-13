const connection = require("../../knexfile")["default"];
const database = require("knex")(connection);

module.exports = { db: database };
