// Server-side copy of the rules the Edit Profile form applies, so they can't be skipped
// by sending a hand-made request.

const MAX_TEAMS = 2
const MAX_TEAMS_FOR_CR = 1
const MAX_WORK_EXPERIENCE = 5

// Students choose these roles themselves (same values as the form's dropdowns).
// Senate and Student Council are elected roles: students can never set or remove them.
const SELF_SERVICE_REP_TYPES = ['HR', 'CR']
const ELECTED_REP_TYPES = ['Senate', 'Student Council']
const HR_POSITIONS = Array.from({ length: 18 }, (_, i) => `Hostel ${i + 1}`)
const CR_POSITIONS = [
    'ABM-I',
    'CR-Section A', 'CR-Section B', 'CR-Section C', 'CR-Section D', 'CR-Section E',
    'CR-Section F', 'CR-Section G', 'CR-Section H', 'CR-Section I',
    'Term 4 ABM All Courses', 'Term 5 ABM All Courses', 'Term 6 ABM All Courses',
]
const REP_POSITIONS = { HR: HR_POSITIONS, CR: CR_POSITIONS }

// The programme is part of the student ID (PGP42123, ABM23045, PGPSM10012, PHD24007...),
// so it's derived from the ID instead of being typed in. Longest prefix first.
const ID_PREFIX_BATCH = [
    ['PGPSM', 'pgpsm'],
    ['PGP', 'pgp'],
    ['ABM', 'abm'],
    ['PHD', 'fpm'],
    ['FPM', 'fpm'],
    ['IEP', 'iep'],
]

const batchFromStudentId = (studentId) => {
    const id = String(studentId || '').toUpperCase()
    for (const [prefix, batch] of ID_PREFIX_BATCH) {
        if (id.startsWith(prefix) && /^\d/.test(id.slice(prefix.length))) return batch
    }
    return null
}

const isUnsetBatch = (batch) => !batch || ['N/A', 'NA', '0', ''].includes(String(batch).trim().toUpperCase())

module.exports = {
    MAX_TEAMS,
    MAX_TEAMS_FOR_CR,
    MAX_WORK_EXPERIENCE,
    SELF_SERVICE_REP_TYPES,
    ELECTED_REP_TYPES,
    REP_POSITIONS,
    batchFromStudentId,
    isUnsetBatch,
}
