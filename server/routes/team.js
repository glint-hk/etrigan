const { Router} = require("express")

const { db } = require("../db/db")
const authMiddleware = require("../middleware/authmiddleware")
const serializer = require("../serializers/serializer")

const TeamRouter = Router({ caseSensitive: false })

TeamRouter.get("/get_team_details", authMiddleware.verifyUser, async(req, res, next) => {

    let teamid= req.query.teamid
    try {
        let team = await db.table('team').where('teamid', '=',teamid).first()
        if (!team) {
            res.status(400).send({'success': false, 'data': null, 'error': 'Invalid team id'})
            return
        }

        let team_details = serializer.teamDetailsSerializer(team)
        res.status(200).send({'success': true, 'data': team_details, 'error': null})
    } catch(err) {
        console.log(err)
        res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
    }
});


TeamRouter.get("/get_team_members", authMiddleware.verifyUser, async(req, res, next) => {
    let teamid= req.query.teamid
    try {
        let members = await db.table('team_student')
                              .where('team_student.teamid', '=',teamid)
                              .innerJoin('people', 'team_student.studentid', '=', 'people.peopleid')
                              .select('people.peopleid', 'people.firstname','people.middlename','people.lastname')
                              .orderByRaw(`TRIM(CONCAT_WS(' ', NULLIF(firstname, ''), NULLIF(middlename, ''), NULLIF(lastname, '')))`)
        if (!members || members.length == 0) {
            res.status(400).send({'success': false, 'data': null, 'error': 'Invalid team id'})
            return
        }
        let response = [];
        members.forEach(function(user) {
            response.push(serializer.teamMembersSerializer(user))
        })
        res.status(200).send({'success': true, 'data': response, 'error': null})
    } catch(err) {
        console.log(err)
        res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
    }
});


TeamRouter.get("/get_stex", authMiddleware.verifyUser, async(req, res, next) => {
   
    try{
        let members = await db.table('student')
                              .whereNotIn('student.stex_univ', ['NA',''])
                              .innerJoin('people', 'student.studentid', '=', 'people.peopleid')
                              .select('people.peopleid', 'people.firstname','people.middlename','people.lastname')
                              .orderByRaw(`TRIM(CONCAT_WS(' ', NULLIF(firstname, ''), NULLIF(middlename, ''), NULLIF(lastname, '')))`)
        console.log(members)
        let response = [];
        members.forEach(function(user) {
            response.push(serializer.teamMembersSerializer(user))
        })
        res.status(200).send({'success': true, 'data': response, 'error': null})
    }catch(err) {
        console.log(err)
        res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
    }
});


TeamRouter.get("/get_representatives", authMiddleware.verifyUser, async(req, res, next) => {
    let rep_type = req.query.type;
    try{
        let members = await db.table('representatives').where('representatives.rep_type', '=', rep_type)
                              .innerJoin('people', 'representatives.studentid', '=', 'people.peopleid')
                              .select('people.peopleid', 'people.firstname','people.middlename','people.lastname', 'representatives.rep_type','representatives.rep_position')
                              .orderByRaw(`TRIM(CONCAT_WS(' ', NULLIF(firstname, ''), NULLIF(middlename, ''), NULLIF(lastname, '')))`)
        if(members && members.length>0){
            const output = members.map((x) => serializer.memberDetailsSerializer(x))
            res.status(200).send({'success': true, 'data': output, 'error': null})
        }
        else{
            res.status(400).send({'success': false, 'data': null, 'error': 'Invalid query - incorrect representative type'})
        }
    }catch(err) {
        console.log(err)
        res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
    }
});

module.exports = TeamRouter;
