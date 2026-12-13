const { Router} = require("express")

const { db } = require("../db/db")
const authMiddleware = require("../middleware/authmiddleware")
const serializer = require("../serializers/serializer")
const { normalizeProfileUrl } = require("../utils/url")
const { MAX_TEAMS, MAX_TEAMS_FOR_CR, MAX_WORK_EXPERIENCE, SELF_SERVICE_REP_TYPES, REP_POSITIONS, batchFromStudentId, isUnsetBatch } = require("../utils/profileRules")
const EditProfileRouter = Router({ caseSensitive: false })

EditProfileRouter.get("/profile_data", authMiddleware.verifyUser, async(req, res, next) => {
    let people_id = res.locals.peopleid
    try {
        let people = await db.table('people').where('peopleid', people_id).first()
        if (!people) {
            res.status(400).send({'success': false, 'data': null, 'error': 'Invalid people id'})
            return
        }
        
        // get profile 
        if (people.type == "professor") {
            let profProfile = await db.table('people')
                                    .innerJoin('professor', 'professor.profid', '=', 'people.peopleid')
                                    .where('professor.profid', people_id).first()
            
            res.status(200).send({'success': true, 'data': profProfile, 'error': null})
        }
        else if(people.type == "cca"){
            let ccaProfile = await db.table('people')
                                     .innerJoin('team', 'people.peopleid','=', 'team.teamid')
                                     .where ('team.teamid',people_id).first()

            res.status(200).send({'success': true, 'data': ccaProfile, 'error': null})
        }
        else if(people.type == "student") {
            let studentDetails = await db.table('people').where('student.studentid', people_id)
                                .innerJoin('student','people.peopleid','=', 'student.studentid' ).first()

            let studentRepresentative = await db.table('representatives').where('studentid',people_id).first()
            
            if(!studentRepresentative){
                studentDetails.rep_type = ''
                studentDetails.rep_position = ''
            }
            else{
                studentDetails.rep_type = studentRepresentative.rep_type
                studentDetails.rep_position = studentRepresentative.rep_position
            }

            let workExperienceEntries = await db.table('work_experience').where('work_experience.studentid',people_id)
                                         .select('industry', 'company','functional_area','designation','duration_months',
                                         'from_date','to_date','awards')

            let total_duration = await db.table('work_experience').where('work_experience.studentid',people_id)
                                         .sum('duration_months as total_duration').first()

            let teamNames =  await db.table('team_student')
                                     .innerJoin('team','team.teamid','=', 'team_student.teamid' )
                                     .where('team_student.studentid',people_id)
                                     .select('team.teamid','teamname','teamtype')

            let workExperience={total_duration,workExperienceEntries}
            let details = serializer.studentEditProfileSerializer(studentDetails)
            let studentProfile= { studentDetails: details, workExperience, teamNames }
            console.log(studentProfile)
            res.status(200).send({'success': true, 'data': studentProfile, 'error': null})
        }
        else{
            res.status(400).send({'success': false, 'data': null, 'error': 'No profile for the people type'})
            return
        }
    } catch(err) {
        console.log(err)
        res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
    }
});

EditProfileRouter.post("/update_team", authMiddleware.verifyUser, async(req, res, next) => {
    let peopleid = res.locals.peopleid
    let teamid = req.body.teamid
    let teamName = req.body.teamname
    let teamDesc = req.body.teamdesc
    try{
        await db.table('team').where('teamid', teamid).update({
            teamname: teamName,
            teamdesc: teamDesc,
            updated_at: new Date()
        })
        res.status(200).send({'success': true, 'data': null, 'error': null})
    } catch(err) {
        console.log(err)
        res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
    }
});


//Edit Profile - Save Changes

const STUDENT_FIELDS = [
    'nickname', 'cat_score', 'tenth_cgpa', 'twelfth_cgpa',
    'grad_degree', 'grad_specialization', 'grad_institute', 'grad_fieldofedu', 'grad_location',
    'grad_start_month', 'grad_start_year', 'grad_end_month', 'grad_end_year', 'grad_duration', 'grad_cgpa', 'grad_max_cgpa',
    'postgrad_degree', 'postgrad_specialization', 'postgrad_fieldofedu', 'postgrad_institute', 'postgrad_location',
    'postgrad_start_month', 'postgrad_start_year', 'postgrad_end_month', 'postgrad_end_year', 'postgrad_duration',
    'postgrad_cgpa', 'postgrad_max_cgpa', 'acads_additional_info', 'certification', 'certification_other',
    'iiml_room', 'linkedinurl', 'personal_page', 'status_msg',
    'iiml_emergency_contact_name', 'iiml_emergency_contact_number', 'stex_univ',
    'specialization1', 'specialization2', 'specialization3', 'area_of_interest',
    'summers_company', 'summers_functional_area', 'summers_designation',
    'finals_company', 'finals_functional_area', 'finals_designation',
    'personal_emergency_contact_number', 'address', 'city', 'pincode', 'state', 'country',
    // `batch` is deliberately missing: it is derived from the student ID (see profileRules)
]
const PEOPLE_FIELDS = ['firstname', 'middlename', 'lastname', 'gender', 'personal_email', 'about_me', 'mobile_number', 'marital_status']
const PROFESSOR_FIELDS = ['designation', 'department', 'teaching', 'linkedinurl']

const pickFields = (source, fields) => {
    const out = {}
    for (const f of fields) out[f] = source[f]
    return out
}

EditProfileRouter.post("/update_profile_data", authMiddleware.verifyUser, async(req, res, next) => {
    let peopleid = res.locals.peopleid
    let studentDetails = req.body.studentDetails
    let workExperience = req.body.workExperience
    let teamNames = req.body.teamNames
    let professorDetails = req.body.professorDetails

    const timeOffset = new Date().getTimezoneOffset() * 60 * 1000
    const toLocalDate = (value) => {
        const d = new Date(value)
        if (isNaN(d.getTime())) return null
        return new Date(d - timeOffset).toISOString().slice(0, 10)
    }
    const fail = (message) => res.status(400).send({'success': false, 'data': null, 'error': message})

    // Validate links before anything is written, so a bad link doesn't leave a half-saved profile
    const linkFields = [
        [studentDetails, 'linkedinurl', 'LinkedIn URL'],
        [studentDetails, 'personal_page', 'Personal page'],
        [professorDetails, 'linkedinurl', 'LinkedIn URL'],
    ]
    for (const [details, field, label] of linkFields) {
        if (!details || !(field in details)) continue
        const normalized = normalizeProfileUrl(details[field])
        if (normalized === null) return fail(`${label} must be a web address starting with https://`)
        details[field] = normalized
    }

    try {
        const person = await db.table('people').where('peopleid', peopleid).first()
        if (!person) return fail('Invalid people id')
        if ((studentDetails || workExperience || teamNames) && person.type !== 'student') return fail('Only students can edit student details')
        if (professorDetails && person.type !== 'professor') return fail('Only faculty can edit faculty details')

        // ---- Representative role ----
        // null: leave roles as they are. 'none': remove the student's HR/CR role. object: set it.
        // Senate and Student Council are elected: the form only echoes them back, and they're never changed here.
        let repChange = null
        if (studentDetails && 'rep_type' in studentDetails) {
            const repType = studentDetails.rep_type || ''
            if (repType === '' || repType === 'None') {
                repChange = 'none'
            } else if (SELF_SERVICE_REP_TYPES.includes(repType)) {
                const position = studentDetails.rep_position
                const current = await db.table('representatives').where({ studentid: peopleid, rep_type: repType }).first()
                const keepsCurrent = current && current.rep_position === position
                if (!REP_POSITIONS[repType].includes(position) && !keepsCurrent) return fail(`Please choose a valid ${repType} position`)
                repChange = { type: repType, position }
            }
            // anything else (elected roles, sports captains...) is left untouched
        }

        // ---- CCA membership ----
        let newTeamIds = null // null: membership unchanged
        if (teamNames !== undefined && teamNames !== null) {
            if (!Array.isArray(teamNames)) return fail('Invalid CCA list')
            const ids = teamNames.map((t) => t && t.teamid)
            if (ids.some((id) => typeof id !== 'string' || id === '')) return fail('Invalid CCA list')
            if (new Set(ids).size !== ids.length) return fail('The same CCA was selected twice')

            const currentIds = (await db.table('team_student').where('studentid', peopleid).select('teamid')).map((r) => r.teamid)
            const unchanged = ids.length === currentIds.length && ids.every((id) => currentIds.includes(id))
            if (!unchanged) {
                const isCR = repChange === 'none' ? false
                    : repChange ? repChange.type === 'CR'
                    : !!(await db.table('representatives').where({ studentid: peopleid, rep_type: 'CR' }).first())
                const maxTeams = isCR ? MAX_TEAMS_FOR_CR : MAX_TEAMS
                if (ids.length > maxTeams) {
                    return fail(isCR ? 'A Class Representative can be part of only 1 CCA' : `A student can be a part of a maximum of ${MAX_TEAMS} CCAs`)
                }
                const teams = ids.length ? await db.table('team').whereIn('teamid', ids).select('teamid', 'teamtype') : []
                if (teams.length !== ids.length) return fail('Unknown CCA selected')
                if (teams.filter((t) => t.teamtype === 'committee' || t.teamtype === 'aig').length > 1) {
                    return fail('You can be part of only one committee or AIG')
                }
                newTeamIds = ids
            }
        }

        // ---- Work experience ----
        let workRows = null
        if (workExperience) {
            const entries = workExperience.workExperienceEntries
            if (!Array.isArray(entries)) return fail('Invalid work experience')
            if (entries.length > MAX_WORK_EXPERIENCE) return fail(`A maximum of ${MAX_WORK_EXPERIENCE} entries are allowed`)
            workRows = []
            for (const entry of entries) {
                if (!entry || typeof entry !== 'object') return fail('Invalid work experience')
                const from = toLocalDate(entry.from_date)
                const to = toLocalDate(entry.to_date)
                if (!from || !to) return fail('Please enter valid work experience dates')
                workRows.push({
                    studentid: peopleid,
                    industry: entry.industry,
                    company: entry.company,
                    functional_area: entry.functional_area,
                    designation: entry.designation,
                    duration_months: entry.duration_months,
                    from_date: from,
                    to_date: to,
                    awards: entry.awards,
                    updated_at: new Date(),
                })
            }
        }

        let studentUpdate = null
        if (studentDetails) {
            const actual_dob = toLocalDate(studentDetails.actual_dob)
            const official_dob = toLocalDate(studentDetails.official_dob)
            if (!actual_dob || !official_dob) return fail('Please enter a valid date of birth')
            studentUpdate = { ...pickFields(studentDetails, STUDENT_FIELDS), actual_dob, official_dob, updated_at: new Date() }

            // Fill in the programme from the ID for records that don't have one yet
            const current = await db.table('student').where('studentid', peopleid).first('batch')
            const derivedBatch = batchFromStudentId(peopleid)
            if (derivedBatch && isUnsetBatch(current && current.batch)) studentUpdate.batch = derivedBatch
        }

        // Everything is validated: write it all or nothing
        await db.transaction(async (trx) => {
            if (studentDetails) {
                await trx('people').where('peopleId', peopleid).update({ ...pickFields(studentDetails, PEOPLE_FIELDS), updated_at: new Date() })
                await trx('student').where('studentid', peopleid).update(studentUpdate)
            }

            if (repChange) {
                await trx('representatives').where('studentid', peopleid).whereIn('rep_type', SELF_SERVICE_REP_TYPES).delete()
                if (repChange !== 'none') {
                    await trx('representatives').insert({ studentid: peopleid, rep_type: repChange.type, rep_position: repChange.position })
                }
            }

            if (newTeamIds) {
                await trx('team_student').where('studentid', peopleid).delete()
                if (newTeamIds.length) {
                    await trx('team_student').insert(newTeamIds.map((teamid) => ({ studentid: peopleid, teamid, created_at: new Date(), updated_at: new Date() })))
                }
            }

            if (workRows) {
                await trx('work_experience').where('studentid', peopleid).delete()
                if (workRows.length) await trx('work_experience').insert(workRows)
            }

            if (professorDetails) {
                await trx('people').where('peopleId', peopleid).update({ ...pickFields(professorDetails, PEOPLE_FIELDS), updated_at: new Date() })
                await trx('professor').where('profid', peopleid).update({ ...pickFields(professorDetails, PROFESSOR_FIELDS), updated_at: new Date() })
            }
        })

        res.status(200).send({'success': true, 'data': null, 'error': null})
    } catch(err) {
        console.log(err)
        res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
    }
});


module.exports = EditProfileRouter;
