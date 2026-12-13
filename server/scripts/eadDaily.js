// Runs the EAD daily emails by hand (the server also runs them every day).
//   node server/scripts/eadDaily.js --dry-run   show who would get what, send nothing
//   node server/scripts/eadDaily.js             send the reminders and the council@ summary now
const path = require("path")
process.chdir(path.join(__dirname, "../.."))
const { runDailyEmails } = require("../utils/eadDaily")

const dryRun = process.argv.includes("--dry-run")
runDailyEmails({ dryRun })
    .then(({ reminders = [], summary }) => {
        console.log(`Reminders${dryRun ? " (dry run)" : ""}:`)
        if (!reminders.length) console.log("  none due")
        reminders.forEach((r) => console.log(`  ${r.position} -> ${r.to.join(", ") || "(no mailbox)"}: forms ${r.forms.map((id) => "#" + id).join(", ")}`))
        console.log(`Council summary: ${summary ? `${summary.pending} form(s) with the council, to ${summary.to.join(", ") || "(no council@ mailbox)"}${summary.sent ? ", sent" : dryRun ? "" : ", not sent"}` : "failed"}`)
        process.exit(0)
    })
    .catch((err) => { console.error(err.message); process.exit(1) })
