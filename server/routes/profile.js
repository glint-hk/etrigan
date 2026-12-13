const { Router } = require("express");

const { db } = require("../db/db");
const authMiddleware = require("../middleware/authmiddleware");
const serializer = require("../serializers/serializer");

const ProfileRouter = Router({ caseSensitive: false });

// People IDs excluded from the "Most Viewed Profiles" results
const TOP_PROFILES_BLOCKLIST = ["PGP41147", "PGP41143"].map((id) =>
  id.toUpperCase()
);

ProfileRouter.get(
  "/profile",
  authMiddleware.verifyUser,
  async (req, res, next) => {
    let people_id = req.query.id;
    try {
      let people = await db
        .table("people")
        .where("peopleid", people_id)
        .first();
      if (!people) {
        res
          .status(400)
          .send({ success: false, data: null, error: "Invalid people id" });
        return;
      }
      // Store Search history
      if(res.locals.peopleid!=people_id) await db.table("search_history").insert([{ searchid: people_id }]);

      // get profile
      if (people.type === "professor") {
        let professor = await db
          .table("professor")
          .innerJoin("people", "professor.profid", "=", "people.peopleid")
          .where("professor.profid", people_id)
          .first();
        let profProfile = serializer.professorProfileSerializer(professor);
        res.status(200).send({ success: true, data: profProfile, error: null });
      } else {
        let student = await db
          .table("student")
          .where("student.studentid", people_id)
          .innerJoin("people", "student.studentid", "=", "people.peopleid")
          .first();
        if (student === undefined) {
          res.status(400).send({ success: false, data: 'No data exists for this student', error: null });
          return;
        }
        let teamNames = await db
          .table("team_student")
          .innerJoin("team", "team.teamid", "=", "team_student.teamid")
          .where("team_student.studentid", people_id)
          .select("team.teamid", "teamname", "teamtype");
        let studentRepresentatives = await db
          .table("representatives")
          .where("studentid", people_id)
          .select();
        // if (!studentRepresentative) {
        //   student.rep_type = "";
        //   student.rep_position = "";
        // } else {
        //   student.rep_type = studentRepresentative.rep_type;
        //   student.rep_position = studentRepresentative.rep_position;
        // }

        // Modify how we attach the rep data to student object
        if (!studentRepresentatives || studentRepresentatives.length === 0) {
          student.representatives = [];  // Empty array instead of empty strings
        } else {
          student.representatives = studentRepresentatives.map(rep => ({
            type: rep.rep_type,
            position: rep.rep_position
          }));
        }
        
        student.teamNames = teamNames;
        let response = serializer.studentProfileSerializer(student)
        res.status(200).send({ success: true, data: response, error: null });
      }
    } catch (err) {
      console.log(err);
      res
        .status(500)
        .send({
          success: false,
          data: null,
          error: "Something unexpected has occurred, Please try again !",
        });
    }
  }
);

// Get top profiles from Search history table

ProfileRouter.get(
  "/fetchTopProfiles",
  authMiddleware.verifyUser,
  async (req, res, next) => {
    let days = req.query.days;
    try {
      days = days && Number.isInteger(Number(days)) ? parseInt(days) : 1;
      const currentDate = new Date();
      const startingWindow = new Date(currentDate);
      startingWindow.setDate(startingWindow.getDate() - days);

      let resultsTopProfiles = await db
        .table("search_history")
        .innerJoin("people", "search_history.searchid", "=", "people.peopleid")
        .where("people.type", "=", "student")
        .andWhere(db.raw("search_history.created_at >= ?", startingWindow))
        .whereNotIn(db.raw("UPPER(people.peopleid)"), TOP_PROFILES_BLOCKLIST)
        .select(
          "people.peopleid",
          "people.firstname",
          "people.middlename",
          "people.lastname",
          "people.type"
        )
        .count("search_history.searchid as searchCount")
        .groupBy("people.peopleid")
        .orderBy("searchCount", "desc")
        .limit(5);
      let response = [];
      resultsTopProfiles.forEach(function (user) {
        response.push(serializer.userSearchSerializer(user));
      });
      res.status(200).send({ success: true, data: response, error: null });
    } catch (err) {
      console.error(err);
      res
        .status(500)
        .send({
          success: false,
          data: null,
          error: "Error retrieving top profiles",
        });
    }
  }
);

ProfileRouter.get(
  "/related-people",
  authMiddleware.verifyUser,
  async (req, res, next) => {
    let summers_company = req.query.summers;
    let place = req.query.place;
    let selfId = res.locals.peopleid;
    let profileId = req.query.profileId;
    try {
      let resultInternCompanyResponse = [];
      let resultSameCityResponse = [];

      // Query for interns at the specified company
      let interns = await db
        .table("student")
        .join("people", "student.studentid", "=", "people.peopleid")
        .select(
          "people.firstname",
          "people.middlename",
          "people.lastname",
          "people.type",
          "people.peopleid",
          "student.summers_company"
        )
        .where("student.summers_company", "=", summers_company)
        .andWhere("student.summers_company", "<>", "N/A")
        .andWhere("student.studentid", "<>", profileId)
        .orderByRaw("RAND()")
        .limit(30);
      
      interns.forEach(function (user) {
        resultInternCompanyResponse.push(serializer.userSearchSerializer(user));
      });

      // Query for students from the specified city
      let city = await db
        .table("student")
        .join("people", "student.studentid", "=", "people.peopleid")
        .select(
          "people.firstname",
          "people.middlename",
          "people.lastname",
          "people.type",
          "people.peopleid",
          "student.city"
        )
        .whereNotNull("student.state")
        .andWhere("student.state", "=", place)
        .andWhere("student.studentid", "<>", profileId)
        .orderByRaw("RAND()")
        .limit(50)

      city.forEach(function (user) {
        resultSameCityResponse.push(serializer.userSearchSerializer(user));
      });

      res
        .status(200)
        .send({
          success: true,
          data: { resultInternCompanyResponse, resultSameCityResponse },
          error: null,
        });
    } catch (err) {
      console.error(err);
      res.status(500).send("Error retrieving data");
    }
  }
);

module.exports = ProfileRouter;
