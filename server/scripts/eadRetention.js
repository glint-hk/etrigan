// Runs the EAD 2-year clean-up by hand (the server also runs it daily).
//   node server/scripts/eadRetention.js --dry-run   list what would be deleted
//   node server/scripts/eadRetention.js             delete
const path = require("path")
process.chdir(path.join(__dirname, "../.."))
const { purgeOldEads, RETENTION_YEARS } = require("../utils/eadRetention")

const dryRun = process.argv.includes("--dry-run")
purgeOldEads({ dryRun })
    .then(({ cutoff, count, forms }) => {
        console.log(`Retention: ${RETENTION_YEARS} years. Forms with no activity since ${cutoff.toISOString().slice(0, 10)}: ${count}`)
        forms.forEach((f) => console.log(`  #${f.id} ${f.form_type} "${f.event_name}" (${f.status}), last activity ${new Date(f.updated_at).toISOString().slice(0, 10)}`))
        console.log(dryRun ? "Dry run: nothing deleted." : `Deleted ${count}.`)
        process.exit(0)
    })
    .catch((err) => { console.error(err.message); process.exit(1) })
