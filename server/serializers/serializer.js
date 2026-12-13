const { formatName, formatDateToLocalIndia } = require("../utils/utils");

const userDetailsSerializer = (user) => {
    return {
        access_token: user.auth_token,
        people_id: user.peopleid,
        type: user.type,
        first_name: user.firstname,
        middle_name: user.middlename,
        last_name: user.lastname,
        display_name: formatName(user.firstname, user.middlename, user.lastname),
        email: user.institute_email,
        last_login: user.last_login,
        login_type: user.login_type,
        google_name : user.googleName,
        google_profilePic : user.googleprofilepic,
    }
};

const userSearchSerializer = (user) => {
    return {
        people_id: user.peopleid,
        type: user.type,
        display_name: formatName(user.firstname, user.middlename, user.lastname),
    }
}

const professorProfileSerializer = (prof) => {
    return {
        people_id: prof.peopleid,
        type: prof.type,
        first_name: prof.firstname,
        middle_name: prof.middlename,
        last_name: prof.lastname,
        institute_email: prof.institute_email,
        personal_email: prof.personal_email,
        about_me: prof.about_me,
        mobile_number: formatMobileNumber(prof.mobile_number),
        tel: '91' + formatMobileNumber(prof.mobile_number),
        designation: prof.designation,
        department: prof.department,
        teaching: prof.teaching,
        linkedinurl: prof.linkedinurl,
        display_name: formatName(prof.firstname, prof.middlename, prof.lastname)
    }
}

const studentEditProfileSerializer = (student) => {
    return {
        ...student,
        people_id: student.peopleid,
        type: student.type,
        first_name: student.firstname,
        middle_name: student.middlename,
        last_name: student.lastname,
        display_name:formatName(student.display_name),
        gender: student.gender,
        institute_email: student.institute_email,
        personal_email: student.personal_email,
        about_me: student.about_me,
        mobile_number: formatMobileNumber(student.mobile_number),
        official_dob: student.official_dob,
        actual_dob: student.actual_dob,
        grad_degree: student.grad_degree,
        grad_specialization: student.grad_specialization,
        grad_institute: student.grad_institute,
        grad_fieldofedu:student.grad_fieldofedu,
        grad_location: student.grad_location,
        grad_end_year: student.grad_end_year,
        postgrad_degree: student.postgrad_degree,
        postgrad_specialization: student.postgrad_specialization,
        postgrad_institute: student.postgrad_institute,
        postgrad_location: student.postgrad_location,
        postgrad_end_year: student.postgrad_end_year,
        certification: student.certification,
        batch: student.batch,
        iiml_room: student.iiml_room,
        linkedinurl: student.linkedinurl,
        personal_page: student.personal_page,
        status_msg: student.status_msg,
        iiml_emergency_contact_name: student.iiml_emergency_contact_name,
        iiml_emergency_contact_number: formatMobileNumber(student.iiml_emergency_contact_number),
        stex_univ: student.stex_univ,
        specialization1: student.specialization1,
        specialization2: student.specialization2,
        specialization3: student.specialization3,
        area_of_interest: student.area_of_interest,
        summers_company: student.summers_company,
        finals_company: student.finals_company,
        city: student.city,
        representative_type: student.rep_type,
        representative_position: student.rep_position,
    }   
}

const teamDetailsSerializer = (team) => {
    return {
        teamid: team.teamid,
        teamname: team.teamname,
        teamtype: team.teamtype,
        teamemail: team.teamemail,
        teamdesc: team.teamdesc,
    }
}

const teamMembersSerializer = (members) => {
    return {
        studentid: members.peopleid,
        first_name: members.firstname,
        middle_name: members.middlename,
        last_name: members.lastname,
        display_name: formatName(members.firstname, members.middlename, members.lastname)
    }
}


const studentBirthdaySerializer = (student) => {
    return {
        studentid: student.studentid,
        first_name: student.firstname,
        middle_name: student.middlename,
        last_name: student.lastname,
        actual_dob: student.actual_dob.toString().slice(4, 10),
        display_name: formatName(student.firstname, student.middlename, student.lastname)
    }
}

const studentProfileSerializer = (student) => {
    return {
        ...student,
        tel: '91' + formatMobileNumber(student.mobile_number),
        mobile_number: formatMobileNumber(student.mobile_number),
        actual_dob: formatDateToLocalIndia(new Date(student.actual_dob)),
        official_dob: formatDateToLocalIndia(new Date(student.official_dob)),
        display_name: formatName(student.firstname, student.middlename, student.lastname)
    }
}

const memberDetailsSerializer = (memberDetails) => {
    return {
        ...memberDetails,
        peopleid: memberDetails.peopleid,
        first_name: memberDetails.firstname,
        middle_name: memberDetails.middlename,
        last_name: memberDetails.lastname,
        display_name: formatName(memberDetails.firstname, memberDetails.middlename, memberDetails.lastname)
    }
}

function formatMobileNumber(mobileNumber) {
    if(!mobileNumber) return;
    // Step 1: Remove leading '+' if present
    if (mobileNumber.startsWith('+')) {
      mobileNumber = mobileNumber.slice(1);
    }
  
    // Step 2: Check the length and trim to last 10 characters if necessary
    if (mobileNumber.length > 10) {
      mobileNumber = mobileNumber.slice(-10);
    }
  
    return mobileNumber;
  }


module.exports = {
    userDetailsSerializer,
    userSearchSerializer,
    professorProfileSerializer,
    studentProfileSerializer,
    teamDetailsSerializer,
    teamMembersSerializer,
    studentBirthdaySerializer,
    studentEditProfileSerializer,
    memberDetailsSerializer
}
