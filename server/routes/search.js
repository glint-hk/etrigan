const { Router} = require("express")

const { db } = require("../db/db")
const authMiddleware = require("../middleware/authmiddleware")
const serializer = require("../serializers/serializer")

const SearchRouter = Router({ caseSensitive: false })

SearchRouter.get("/get_search_results", authMiddleware.verifyUser, async(req, res, next) => {
    let keyword = '%' + req.query.id + '%'
    let results = {};
    try{
        let resultsByPeopleId = await db.table('people').select('peopleid', 'type', 'firstname', 'middlename', 'lastname').whereNotIn('type',['professor','office']).whereILike('peopleid', keyword).limit(10)
        resultsByPeopleId.forEach(function(user) {
            console.log(user)
            results[user.peopleid] = user
        })
        if (Object.keys(results).length < 10) {
            let resultsByName = await db.table('people').select('peopleid', 'type', 'firstname', 'middlename', 'lastname')
            .whereNotIn('type',['professor','office']).whereRaw(`TRIM(CONCAT_WS(' ', NULLIF(firstname, ''), NULLIF(middlename, ''), NULLIF(lastname, ''))) LIKE ?`, [keyword])
            .orderByRaw(`TRIM(CONCAT_WS(' ', NULLIF(firstname, ''), NULLIF(middlename, ''), NULLIF(lastname, '')))`)
            .limit(10)
            resultsByName.forEach(function(user) {
                console.log(user)
                results[user.peopleid] = user
            })
            if (Object.keys(results).length < 10) {
                let resultsByMobile = await db.table('people').select('peopleid', 'type', 'firstname', 'middlename', 'lastname').whereNotIn('type',['professor','office']).whereILike('mobile_number', keyword).limit(10)
                resultsByMobile.forEach(function(user) {
                    console.log(user)
                    results[user.peopleid] = user
                })
                if (Object.keys(results).length < 10) {
                    let resultsBySummers = await db.table('people').innerJoin('student','people.peopleid','=', 'student.studentid')       
                                                   .select('peopleid', 'type', 'firstname', 'middlename', 'lastname')
                                                   .whereILike('summers_company', keyword).limit(10)
                    resultsBySummers.forEach(function(user) {
                        console.log(user)
                        results[user.peopleid] = user
                    })
                }
            }
        }

        let response = [];
        let counter = 0;

        for (const [peopleId, user] of Object.entries(results)) {
            if (counter > 10) break
            counter = counter + 1
            console.log(peopleId)
            response.push(serializer.userSearchSerializer(user));
        }
        
        res.status(200).send({'success': true, 'data': response, 'error': null})
    } catch(err) {
        console.log(err, err.message);
        res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
        return
    }
});


SearchRouter.post("/advanced_search", authMiddleware.verifyUser, async(req, res, next) => {
    let searchQuery = req.body.data
    let results=[]
    let resultFound = false;
    try{
        let studentid = searchQuery.roll
        let studentName =  searchQuery.name 
        let studentRoom =  searchQuery.room 
        let studentInstitute = searchQuery.gradinsti
        let studentHostel = searchQuery.hostel
        let studentState = searchQuery.state
        let studentCity = searchQuery.city
        let studentSummers = searchQuery.summers
        let studentSummersFuncArea = searchQuery.summers_functional_area
        let studentMobile = searchQuery.mobile
        let studentTeam = searchQuery.committee
        let studentRepresentative = searchQuery.class_rep
        let studentWorkExperience = searchQuery.workex
        let studentSpec1 = searchQuery.spec1
        let studentSpec2 = searchQuery.spec2
        let specCondition = searchQuery.spec_cond
        let studentday_dob = searchQuery.day_dob
        let studentmonth_dob = searchQuery.month_dob

        if(studentid!='' && studentid!='0'){
            studentid= '%' + studentid + '%'
            console.log(studentid)
            let studentidResults = await db.table('people').whereNotIn('type',['professor','office']).whereILike('peopleid',studentid).select('peopleid')
            studentidResults.forEach(function(result){
                results.push(result.peopleid)
            })
            if(results.length){ resultFound=true}
            console.log(results)
        }

        if(studentName!='' && studentName!='0'){
            studentName= '%'+studentName+'%'
            console.log(studentName)
            let currentresults=[]
            let nameResults = await db.table('people').select('peopleid', 'type', 'firstname', 'middlename', 'lastname')
            .whereNotIn('type',['professor','office']).whereRaw(`TRIM(CONCAT_WS(' ', NULLIF(firstname, ''), NULLIF(middlename, ''), NULLIF(lastname, ''))) LIKE ?`, [studentName])
            
            nameResults.forEach(function(result){
                currentresults.push(result.peopleid)
            })
            
            console.log(currentresults)
            if(results.length ){
            results= results.filter(val => currentresults.includes(val))  
            }
            else if(!resultFound){
                results=currentresults
            } 
            if(results.length){resultFound=true}
            console.log(results)         
        }

        if(studentMobile!='' && studentMobile!='0'){
            studentMobile= '%'+studentMobile+'%'
            console.log(studentMobile)
            let currentresults=[]
            let mobileResults = await db.table('people').whereNotIn('type',['professor','office']).whereILike('mobile_number', studentMobile).select('peopleid')
            
            mobileResults.forEach(function(result){
                currentresults.push(result.peopleid)
            })
            console.log(currentresults)
            if(results.length){
                results= results.filter(val => currentresults.includes(val))  
            }
            else if(!resultFound){
                results=currentresults
            } 
            if(results.length){resultFound=true}
            console.log(results)       
        }

        if(studentRoom!='' && studentRoom!='0' ){
            studentRoom= '%'+studentRoom+'%'
            console.log(studentRoom)
            let currentresults=[]
            let roomResults = await db.table('student').whereILike('iiml_room', studentRoom).select('studentid')
            roomResults.forEach(function(result){
                currentresults.push(result.studentid)
            })

            console.log(currentresults)
            if(results.length){
                results= results.filter(val => currentresults.includes(val))  
            }
            else if(!resultFound){
                results=currentresults
            } 
            if(results.length){resultFound=true}
            console.log(results) 
        }

        if(studentHostel!='' && studentHostel!='0' ){
            let studentHostelSearch = studentHostel+'%'
            console.log(studentHostel)
            let currentresults=[]
            let hostelResults = await db.table('student').whereILike('iiml_room', studentHostelSearch).select('studentid','iiml_room')
            hostelResults.forEach(function(result){
                
                if(studentHostel <= 9 && result.iiml_room.toString().length == 3){
                    currentresults.push(result.studentid);
                    //console.log(result.iiml_room.toString()+ ' :'+result.iiml_room.toString().length)
                }
                if(studentHostel > 9 && result.iiml_room.toString().length >= 4){
                    //console.log(result.iiml_room.toString()+ ' :'+result.iiml_room.toString().length)
                    currentresults.push(result.studentid);
                }
            })

            console.log(currentresults)
            if(results.length){
                results= results.filter(val => currentresults.includes(val))  
            }
            else if(!resultFound){
                results=currentresults
            } 
            if(results.length){resultFound=true}
            console.log(results) 
        }

        if(studentInstitute!='' && studentInstitute!='0' ){
            studentInstitute= '%'+studentInstitute+'%'
            console.log(studentInstitute)
            let currentresults=[]
            let gradResults = await db.table('student').whereILike('grad_institute', studentInstitute).select('studentid')
            gradResults.forEach(function(result){
                currentresults.push(result.studentid)
            })

            console.log(currentresults)
            if(results.length){
                results= results.filter(val => currentresults.includes(val))  
            }
            else if(!resultFound){
                results=currentresults
            } 
            if(results.length){resultFound=true}
            console.log(results) 
        }
        
        if(studentState!='' && studentState!='0' ){
            studentState= '%'+studentState+'%'
            console.log(studentState)
            let currentresults=[]
            let stateResults = await db.table('student').whereILike('state', studentState).select('studentid')
            stateResults.forEach(function(result){
                currentresults.push(result.studentid)
            })

            console.log(currentresults)
            if(results.length){
                results= results.filter(val => currentresults.includes(val))  
            }
            else if(!resultFound){
                results=currentresults
            } 
            if(results.length){resultFound=true}
            console.log(results)
        }

        if(studentCity!='' && studentCity!='0' ){
            studentCity= '%'+studentCity+'%'
            console.log(studentCity)
            let currentresults=[]
            let cityResults = await db.table('student').whereILike('city', studentCity).select('studentid')
            cityResults.forEach(function(result){
                currentresults.push(result.studentid)
            })

            console.log(currentresults)
            if(results.length){
                results= results.filter(val => currentresults.includes(val))  
            }
            else if(!resultFound){
                results=currentresults
            } 
            if(results.length){resultFound=true}
            console.log(results) 
        }

        if(studentSummers!='' && studentSummers!='0' ){
            studentSummers= '%'+studentSummers+'%'
            console.log(studentSummers)
            let currentresults=[]
            let summersResults = await db.table('student').whereILike('summers_company', studentSummers).select('studentid')
            summersResults.forEach(function(result){
                currentresults.push(result.studentid)
            })
            console.log(currentresults)
            if(results.length){
                results= results.filter(val => currentresults.includes(val))  
            }
            else if(!resultFound){
                results=currentresults
            } 
            if(results.length){resultFound=true}
            console.log(results)
        }

        if(studentSummersFuncArea !='' && studentSummersFuncArea !='0' ){
            let currentresults=[]
            let summersFuncResults = await db.table('student').whereILike('summers_functional_area', studentSummersFuncArea).select('studentid')
            summersFuncResults.forEach(function(result){
                currentresults.push(result.studentid)
            })
            if(results.length){
                results= results.filter(val => currentresults.includes(val))  
            }
            else if(!resultFound){
                results=currentresults
            } 
            if(results.length){resultFound=true}
        }

        if(studentTeam!='' && studentTeam!='0' ){
            studentTeam = '%'+ studentTeam + '%'
            console.log(studentTeam)
            let currentresults=[]
            let teamResults = await db.table('team_student').whereILike('teamid', studentTeam).select('studentid')
            teamResults.forEach(function(result){
                currentresults.push(result.studentid)
            })
            console.log(currentresults)
            if(results.length){
                results= results.filter(val => currentresults.includes(val))  
            }
            else{
                results=currentresults
            } 
            console.log(results)
        }

        if(studentRepresentative!='' && studentRepresentative!='0' ){
            studentRepresentative = '%'+ studentRepresentative + '%'
            console.log(studentRepresentative)
            let currentresults=[]
            let representativeResults = await db.table('representatives').whereILike('rep_position', studentRepresentative).select('studentid')
            representativeResults.forEach(function(result){
                currentresults.push(result.studentid)
            })
            console.log(currentresults)
            if(results.length){
                results= results.filter(val => currentresults.includes(val))  
            }
            else if(!resultFound){
                results=currentresults
            } 
            if(results.length){resultFound=true}
            console.log(results) 
        }

        if(studentWorkExperience!='' && studentWorkExperience!='0' ){
            studentWorkExperience = '%'+ studentWorkExperience + '%'
            console.log(studentWorkExperience)
            let currentresults=[]
            let workExResults = await db.table('work_experience').whereILike('industry', studentWorkExperience).select('studentid')
            workExResults.forEach(function(result){
                currentresults.push(result.studentid)
            })
            console.log(currentresults)
            if(results.length){
                results= results.filter(val => currentresults.includes(val))  
            }
            else if(!resultFound){
                results=currentresults
            } 
            if(results.length){resultFound=true}
            console.log(results)
        }
        if((studentSpec1=='' || studentSpec1=='0') && studentSpec2!='' && studentSpec2!='0'){
            studentSpec1=studentSpec2;
            studentSpec2 = '';
        }
        if(studentSpec1!='' && studentSpec1!='0'){

            studentSpec1 = '%'+ studentSpec1 + '%'
            console.log(studentSpec1)
            let currentresults1=[]
            let currentresults2=[]
            let specResults = await db.table('student')
                                        .whereILike('specialization1', studentSpec1)
                                        .orWhereILike('specialization2',studentSpec1)
                                        .orWhereILike('specialization3',studentSpec1)
                                        .select('studentid')
            console.log(specResults.length)
            specResults.forEach(function(result){
                currentresults1.push(result.studentid)
            })

            if(studentSpec2!='' && studentSpec2!='0'){
                studentSpec2 = '%'+ studentSpec2 + '%'
                console.log(studentSpec2)
                specResults = await db.table('student')
                                        .whereILike('specialization1', studentSpec2)
                                        .orWhereILike('specialization2',studentSpec2)
                                        .orWhereILike('specialization3',studentSpec2)
                                        .select('studentid')
                console.log(specResults.length)
                specResults.forEach(function(result){
                currentresults2.push(result.studentid)
                })

                if(currentresults2.length && specCondition!='' && specCondition!='0'){
                    //default - OR
                    if(String(specCondition).toLocaleLowerCase()=='and'){
                        currentresults1 = currentresults1.filter(val => currentresults2.includes(val))
                    }
                    else{
                        currentresults1 = currentresults1.concat(currentresults2)
                    }
                }
                else{
                    currentresults1 = currentresults1.concat(currentresults2)
                }
            }
            console.log(currentresults1)
            console.log(results.length)
            if(results.length){
                results= results.filter(val => currentresults1.includes(val))  
            }
            else if(!resultFound){
                results=currentresults1
            } 
            if(results.length){resultFound=true}
            console.log(results)
        }

        if(studentday_dob!='' && studentday_dob!='0'){

            console.log(studentday_dob)
            let currentresults=[]
            let dayResults = await db.table('student').select('studentid')
                                 .whereRaw('day(student.actual_dob) = ?', [parseInt(studentday_dob)])
                                 
            
            dayResults.forEach(function(result){
                currentresults.push(result.studentid)
            })
            console.log('(----)')
            console.log(currentresults)
            console.log(results)
            if(results.length){
                results= results.filter(val => currentresults.includes(val))  
            }
            else if(!resultFound){
                results=currentresults
            } 
            if(results.length){resultFound=true}
            console.log(results)
        }

        if(studentmonth_dob!='' && studentmonth_dob!='0'){

            console.log(studentmonth_dob)
            let month = new Date(`${studentmonth_dob} 1, 2000`).getMonth() + 1
            let currentresults=[]
            let monthResults = await db.table('student').select('studentid')
                                 .whereRaw('month(student.actual_dob) = ?', [month])
                                 
            monthResults.forEach(function(result){
                currentresults.push(result.studentid)
            })
            console.log(currentresults)
            if(results.length){
                results= results.filter(val => currentresults.includes(val))  
            }
            else if(!resultFound){
                results=currentresults
            } 
            if(results.length){resultFound=true}
            console.log(results)
        }
        if(results.length){
            let searchResults = await db.table('people')
                                        .whereIn('peopleid', results)
                                        .innerJoin('student', 'student.studentid', '=', 'people.peopleid')
                                        .select('student.studentid', 'people.firstname','people.middlename','people.lastname')
                                        .orderByRaw(`TRIM(CONCAT_WS(' ', NULLIF(firstname, ''), NULLIF(middlename, ''), NULLIF(lastname, '')))`)
            console.log(searchResults)
            searchResults.map(obj =>  {
                for (let key in obj) {
                    if (obj[key] === null) {
                        obj[key] = '';
                    }
                }
                return obj;
            });
            res.status(200).send({'success': true, 'data': searchResults, 'error': null})
            return
        }
        res.status(200).send({'success': true, 'data': null, 'error': null})
    }
    catch(err) {
        console.log(err, err.message);
        res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
        return
    }
});

module.exports = SearchRouter;
