const { Router} = require("express")

const { db } = require("../db/db")
const authMiddleware = require("../middleware/authmiddleware")
const serializer = require("../serializers/serializer")

const BirthdayRouter = Router({ caseSensitive: false })

BirthdayRouter.get("/get_birthdays_days", authMiddleware.verifyUser, async(req, res, next) => {
    let noOfDays = Number(req.query.days);
    
    let currentDate = new Date();
    const timeOffset = -330 * 60 * 1000 // india local offset is 330
    let localcurrentDate = currentDate - timeOffset
    currentDate= new Date(localcurrentDate)
    if(noOfDays > 0){
        currentDate = new Date(Date.now() - timeOffset + 1*24*60*60*1000)
    }
    const futureDate = new Date(Date.now() - timeOffset + noOfDays*24*60*60*1000)
    let yearChange = false
    if (futureDate.getFullYear() !== currentDate.getFullYear()) {
        yearChange = true
    }
    try{
        let people;
        if (yearChange) {
            let currYearBirthdays = await db.table('people')
                                            .select('studentid', 'firstname', 'middlename', 'lastname', 'actual_dob', 'student.address', 'student.created_at', 'student.updated_at')
                                            .innerJoin('student', 'student.studentid', '=', 'people.peopleid')
                                            .whereRaw('DATE_FORMAT(student.actual_dob, "%m-%d") >= ?', [
                                                currentDate.toISOString().slice(5, 10),
                                            ])
                                            .whereNotNull('student.address')
                                            .andWhereRaw('trim(student.address) != ""')
                                            .orderByRaw('DATE_FORMAT(student.actual_dob, "%m-%d") asc')
            let nextYearBirthdays = await db.table('people')
                                            .select('studentid', 'firstname', 'middlename', 'lastname', 'actual_dob', 'student.address', 'student.created_at', 'student.updated_at')
                                            .innerJoin('student', 'student.studentid', '=', 'people.peopleid')
                                            .whereRaw('DATE_FORMAT(student.actual_dob, "%m-%d") <= ?', [
                                                futureDate.toISOString().slice(5, 10),
                                            ])
                                            .whereNotNull('student.address')
                                            .andWhereRaw('trim(student.address) != ""')
                                            .orderByRaw('DATE_FORMAT(student.actual_dob, "%m-%d") asc')
            people = currYearBirthdays.concat(nextYearBirthdays)
        }
        else {
            people = await db.table('people')
                             .select('studentid', 'firstname', 'middlename', 'lastname', 'actual_dob', 'student.address', 'student.created_at', 'student.updated_at')
                             .innerJoin('student', 'student.studentid', '=', 'people.peopleid')
                             .whereRaw('DATE_FORMAT(student.actual_dob, "%m-%d") >= ? AND DATE_FORMAT(student.actual_dob, "%m-%d") <= ?', [
                                currentDate.toISOString().slice(5, 10), futureDate.toISOString().slice(5, 10)
                             ])
                            .whereNotNull('student.address')
                            .andWhereRaw('trim(student.address) != ""')
                            .orderByRaw('DATE_FORMAT(student.actual_dob, "%m-%d") asc')
        }
        let response = [];
        people.forEach(function(student) {
            response.push(serializer.studentBirthdaySerializer(student))
        })
        res.status(200).send({'success': true, 'data': response, 'error': null})
    } catch(err) {
        console.log(err)
        res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
    }

});



BirthdayRouter.get("/get_birthdays_month", authMiddleware.verifyUser, async(req, res, next) => {
    let noOfMonths = Number(req.query.months);
    
    let currentDate = new Date();
    const timeOffset = currentDate.getTimezoneOffset() * 60 * 1000
    let localcurrentDate = currentDate - timeOffset
    let currentMonth = new Date(localcurrentDate).getMonth()
    let futureMonth=((currentMonth + noOfMonths) % 12) + 1;
    try{
        let people = await db.table('people')
                             .select('studentid', 'firstname', 'middlename', 'lastname', 'actual_dob')
                             .innerJoin('student', 'student.studentid', '=', 'people.peopleid')
                             .whereRaw('month(student.actual_dob) = ?', [futureMonth])
                             .orderByRaw('DATE_FORMAT(student.actual_dob, "%m-%d") asc')
        
        let response = [];
        people.forEach(function(student) {
            response.push(serializer.studentBirthdaySerializer(student))
        })
        res.status(200).send({'success': true, 'data': response, 'error': null})
    } catch(err) {
        console.log(err)
        res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
    }

});


module.exports = BirthdayRouter;
