// Loads the EAD workflow set-up (council role mailboxes, SA Office accounts, CCA routing).
//   node server/scripts/eadSetup.js server/db/ead-setup.json          apply
//   node server/scripts/eadSetup.js server/db/ead-setup.json --check  only show what would change
// Re-running is safe: existing rows are updated, and office accounts missing from the file
// are deactivated (not deleted), so their history stays intact.
const fs = require("fs")
const path = require("path")
process.chdir(path.join(__dirname, "../.."))
const knex = require("knex")(require("../../knexfile").default)
const { COUNCIL_POSITIONS, ROUTABLE_POSITIONS, NO_EAD } = require("../utils/eadWorkflow")

const SA_POSITIONS = ["Student Affairs Office", "Chairperson, Student Affairs"]

const officePeopleId = (email) => ("OFC_" + email.split("@")[0].toUpperCase().replace(/[^A-Z0-9]+/g, "_")).slice(0, 32)

const main = async () => {
    const [file, flag] = process.argv.slice(2)
    if (!file) throw new Error("Usage: node server/scripts/eadSetup.js <config.json> [--check]")
    const dryRun = flag === "--check"
    const config = JSON.parse(fs.readFileSync(file, "utf8"))

    const offices = [
        ...(config.council || []).map((o) => ({ ...o, role: "council" })),
        ...(config.sa_office || []).map((o) => ({ ...o, role: "sa_office" })),
    ].map((o) => ({ ...o, email: String(o.email).trim().toLowerCase() }))

    for (const o of offices) {
        if (!/^[a-z0-9._%+-]+@iiml\.ac\.in$/.test(o.email)) throw new Error(`Not an @iiml.ac.in address: ${o.email}`)
        const allowed = o.role === "council" ? COUNCIL_POSITIONS : SA_POSITIONS
        if (!allowed.includes(o.position)) throw new Error(`Unknown ${o.role} position "${o.position}" for ${o.email}. Use one of: ${allowed.join(", ")}`)
    }

    const teams = await knex("team").select("teamid", "teamname")
    const byName = new Map(teams.map((t) => [t.teamname.trim().toLowerCase(), t]))
    const routing = []
    const unknownTeams = []
    for (const [position, names] of Object.entries(config.cca_secretary || {})) {
        if (!ROUTABLE_POSITIONS.includes(position)) throw new Error(`Unknown secretary position "${position}"`)
        for (const name of names) {
            const team = byName.get(name.trim().toLowerCase())
            if (team) routing.push({ teamid: team.teamid, teamname: team.teamname, position })
            else unknownTeams.push(`${name} (${position})`)
        }
    }
    // CCAs that don't file EADs at all (placement teams)
    for (const name of config.no_ead || []) {
        const team = byName.get(name.trim().toLowerCase())
        if (!team) { unknownTeams.push(`${name} (no EAD)`); continue }
        if (routing.some((r) => r.teamid === team.teamid)) throw new Error(`${team.teamname} is both routed and marked as no EAD`)
        routing.push({ teamid: team.teamid, teamname: team.teamname, position: NO_EAD })
    }
    const routed = new Set(routing.map((r) => r.teamid))
    const unrouted = teams.filter((t) => !routed.has(t.teamid)).map((t) => t.teamname).sort()

    console.log(`Office accounts: ${offices.length}`)
    offices.forEach((o) => console.log(`  ${o.role.padEnd(9)} ${o.position.padEnd(30)} ${o.email}  (${officePeopleId(o.email)})`))
    console.log(`CCA routing: ${routing.filter((r) => r.position !== NO_EAD).length} CCAs routed, ${routing.filter((r) => r.position === NO_EAD).length} that file no EADs`)
    if (unknownTeams.length) console.log(`  Not found in Etrigan's CCA list (skipped): ${unknownTeams.join(", ")}`)
    console.log(`  CCAs without a secretary (their EADs go to the President): ${unrouted.join(", ") || "none"}`)
    if (dryRun) return

    await knex.transaction(async (trx) => {
        const now = new Date()
        for (const o of offices) {
            // An address that already has an Etrigan account (e.g. studentaff@, a faculty-type
            // account) keeps that account untouched and just gets inbox access
            const existing = await trx("people").where("institute_email", o.email).first()
            let peopleid
            if (existing && existing.type !== "office") {
                peopleid = existing.peopleid
                console.log(`  ${o.email}: using the existing ${existing.type} account ${peopleid}`)
            } else {
                peopleid = existing ? existing.peopleid : officePeopleId(o.email)
                const person = { peopleid, type: "office", firstname: o.position, middlename: "", lastname: "", institute_email: o.email, updated_at: now }
                if (existing) await trx("people").where("peopleid", peopleid).update(person)
                else await trx("people").insert({ ...person, created_at: now })
            }

            // Password login no longer exists; the column is required, so it gets an unusable value
            if (!(await trx("user_login").where("institute_email", o.email).first())) {
                await trx("user_login").insert({ peopleid, institute_email: o.email, login_type: "oauth", password: "!", created_at: now, updated_at: now })
            }

            const office = { peopleid, role: o.role, position: o.position, holder_name: o.holder_name || null, active: true, updated_at: now }
            if (await trx("ead_office").where("email", o.email).first()) await trx("ead_office").where("email", o.email).update(office)
            else await trx("ead_office").insert({ email: o.email, ...office, created_at: now })
        }
        const keep = offices.map((o) => o.email)
        const deactivated = await trx("ead_office").whereNotIn("email", keep).where("active", true).update({ active: false, updated_at: now })
        if (deactivated) console.log(`Deactivated ${deactivated} office account(s) not in the file`)

        await trx("cca_secretary").delete()
        if (routing.length) await trx("cca_secretary").insert(routing.map((r) => ({ teamid: r.teamid, position: r.position, updated_at: now })))
    })
    console.log("Done.")
}

main().then(() => process.exit(0)).catch((err) => { console.error(err.message); process.exit(1) })
