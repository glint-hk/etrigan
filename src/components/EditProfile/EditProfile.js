import './EditProfile.scss';
import { useState, useCallback, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRightFromBracket, faCircleExclamation, faPen } from '@fortawesome/free-solid-svg-icons';
import FormContext from '../../context/FormContext';
import BasicDetailsForm from './Forms/BasicDetailsForm'
import EducationDetailsForm from './Forms/EducationDetailsForm';
import WorkExDetailsForm from './Forms/WorkExDetailsForm';
import EtriganProfileForm from './Forms/EtriganProfileForm';
import IIMLSpecificForm from './Forms/IIMLSpecificForm';
import ProfessorDetailsForm from './Forms/ProfessorDetailsForm';
import AuthContext from "../../context/AuthContext";
import { fetchProfileData, uploadProfilePic, updateProfileData, API_URL } from "../../apis";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { AnimatePresence } from 'framer-motion';
import SuccessDialog from '../../common/DialogBoxes/SuccessDialog/SuccessDialog';
import ErrorDialog from '../../common/DialogBoxes/ErrorDialog/ErrorDialog';
import { checkImageExists } from "../../apis.js";
import { teamDetails } from '../constants.js';

export default function EditProfile() {

    const userAuthData = useContext(AuthContext); // Get user auth data from context
    const [studentData, setStudentData] = useState(false);

    const [isLoading, setIsLoading] = useState(true);  // State for loading
    const [error, setError] = useState(null); // State for error
    const [dialogError, setDialogError] = useState(null); // State for error in dialog box

    const [hovered, setHovered] = useState(false); // State for profile pic hover

    const [showSuccessDialog, setShowSuccessDialog] = useState(false);
    const [showErrorDialog, setShowErrorDialog] = useState(false);

    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState(null)


    const handleOpenSuccess = () => setShowSuccessDialog(true);
    const handleCloseSuccess = () => setShowSuccessDialog(false);

    const handleOpenError = () => setShowErrorDialog(true);
    const handleCloseError = () => setShowErrorDialog(false);

    const getProfileDetails = async () => {
        setIsLoading(true); // Start loading
        setError(null); // Reset error state
        setDialogError(null); // Reset dialog error state
        try {
            const res = await fetchProfileData(userAuthData);
            if (res.success && res.data) {
                setStudentData(res.data);
            } else {
                setError("User not found or error in fetching data!");
            }
        } catch (err) {
            setError(err.message || "An unexpected error occurred");
        }
        setIsLoading(false); // End loading
    }

    // Fetch user profile data on page load
    useEffect(() => {
        getProfileDetails();
    }, []); 

    // States for form data
    const [basicFormData, setBasicFormData] = useState({});
    const [educationFormData, setEducationFormData] = useState({});
    const [workExFormData, setWorkExFormData] = useState({});    
    const [profileFormData, setProfileFormData] = useState({});
    const [instiFormData, setInstiFormData] = useState({});
    const [professorFormData, setProfessorFormData] = useState({});

    const extractDate = (dateString) => {
        if (!dateString) {
            return '';
        }
        const dateObject = new Date(dateString);
        const dateISOStringLocal = new Date(dateObject.getTime() - (dateObject.getTimezoneOffset()*60000))
        const formattedDate = dateISOStringLocal.toISOString().split('T')[0];
        return formattedDate;
    }

    // Set form data from fetched data
    useEffect(() => {
        if (userAuthData.data.type === 'professor' && studentData) {
            setProfessorFormData({
                firstName: studentData.firstname || '',
                middleName: studentData.middlename || '',
                lastName: studentData.lastname || '',
                gender: studentData.gender || '',
                designation: studentData.designation || '',
                department: studentData.department || '',
                personalEmail: studentData.personal_email || '',
                mobileNo: studentData.mobile_number || '',
                teaching: studentData.teaching || '',
                linkedinURL: studentData.linkedinurl || '',
                aboutMe: studentData.about_me || ''
            });
        }
        if (userAuthData.data.type === 'student' && studentData) {
            setBasicFormData({
                firstName: studentData.studentDetails.firstname || '',
                middleName: studentData.studentDetails.middlename || '',
                lastName: studentData.studentDetails.lastname || '',
                officialDOB: extractDate(studentData.studentDetails.official_dob) || '',
                batch: studentData.studentDetails.batch || '',
                gender: studentData.studentDetails.gender || '',
                maritalStatus: studentData.studentDetails.marital_status || '',
                actualDOB: extractDate(studentData.studentDetails.actual_dob) || '',
                permanentAddress: studentData.studentDetails.address || '',
                city: studentData.studentDetails.city || '',
                pincode: studentData.studentDetails.pincode || '',
                state: studentData.studentDetails.state || '',
                country: studentData.studentDetails.country || '',
                residencePhone: studentData.studentDetails.personal_emergency_contact_number || '',
                personalEmail: studentData.studentDetails.personal_email || '',
                mobileNo: studentData.studentDetails.mobile_number || '',
                hostelRoomNo: studentData.studentDetails.iiml_room || '',
                emergencyContactName: studentData.studentDetails.iiml_emergency_contact_name || '',
                emergencyContactPhone: studentData.studentDetails.iiml_emergency_contact_number || ''
            });

            setEducationFormData({
                catPercentile: studentData.studentDetails.cat_score || '',
                marks10th: studentData.studentDetails.tenth_cgpa || '',
                marks12th: studentData.studentDetails.twelfth_cgpa || '',
                gradDegree: studentData.studentDetails.grad_degree || '',
                gradSpecialization: studentData.studentDetails.grad_specialization || '',
                gradField: studentData.studentDetails.grad_fieldofedu || '',
                gradInstitute: studentData.studentDetails.grad_institute || '',
                gradInstituteLocation: studentData.studentDetails.grad_location || '',
                gradStartMonth: studentData.studentDetails.grad_start_month || '',
                gradStartYear: studentData.studentDetails.grad_start_year || '',
                gradEndMonth: studentData.studentDetails.grad_end_month || '',
                gradEndYear: studentData.studentDetails.grad_end_year || '',
                gradDuration: studentData.studentDetails.grad_duration || '',
                gradMarks: studentData.studentDetails.grad_cgpa || '',
                gradMaxMarks: studentData.studentDetails.grad_max_cgpa || '',
                postGradDegree: studentData.studentDetails.postgrad_degree || '',
                postGradSpecialization: studentData.studentDetails.postgrad_specialization || '',
                postGradField: studentData.studentDetails.postgrad_fieldofedu || '',
                postGradInstitute: studentData.studentDetails.postgrad_institute || '',
                postGradInstituteLocation: studentData.studentDetails.postgrad_location || '',
                postGradStartMonth: studentData.studentDetails.postgrad_start_month || '',
                postGradStartYear: studentData.studentDetails.postgrad_start_year || '',
                postGradEndMonth: studentData.studentDetails.postgrad_end_month || '',
                postGradEndYear: studentData.studentDetails.postgrad_end_year || '',
                postGradDuration: studentData.studentDetails.postgrad_duration || '',
                postGradMarks: studentData.studentDetails.postgrad_cgpa || '',
                postGradMaxMarks: studentData.studentDetails.postgrad_max_cgpa || '',
                certification: studentData.studentDetails.certification || '',
                certOther: studentData.studentDetails.certification_other || '',
                additionalAcadInfo: studentData.studentDetails.acads_additional_info || ''
            });

            if(studentData?.workExperience?.workExperienceEntries && studentData.workExperience.workExperienceEntries.length > 0) {
                const workExEntries = studentData.workExperience.workExperienceEntries.map((entry) => {
                    return {
                        industry: entry.industry || '',
                        company: entry.company || '',
                        functional_area: entry.functional_area || '',
                        // targetIndustry: entry.target_industry || '',
                        designation: entry.designation || '',
                        // jobPosition: entry.job_position || '',
                        duration_months: entry.duration_months || 0,
                        from_date: extractDate(entry.from_date) || '',
                        to_date: extractDate(entry.to_date) || '',
                        awards: entry.awards || ''
                    }
                });
                setWorkExFormData({
                    workExDuration: studentData.workExperience.total_duration.total_duration || 0,
                    workExperienceEntries: workExEntries,
                });
            }
            else {
                setWorkExFormData({
                    workExDuration: studentData.workExperience.total_duration.total_duration || 0,
                    workExperienceEntries: [],
                });
            }

            // let councilSecy, hr, cr, committee_aig, club_1, club_2 = 'None';
            // if(studentData.studentDetails.rep_type === 'Student Council' || studentData.studentDetails.rep_type === 'Senate') {
            //     councilSecy = studentData.studentDetails.rep_position;
            // }
            // if(studentData.studentDetails.rep_type === 'HR') {
            //     hr = studentData.studentDetails.rep_position;
            // }
            // if(studentData.studentDetails.rep_type === 'CR') {
            //     cr = studentData.studentDetails.rep_position;
            // }
            // if(studentData?.teamNames && studentData?.teamNames.length === 2) {
            //     studentData?.teamNames.forEach((team) => {
            //         if(team.teamtype === 'committee' || team.teamtype === 'aig') {
            //             committee_aig = team.teamname;
            //         } else if(team.teamtype === 'club') {
            //             if(!club_1 || club_1 === 'None') {
            //                 club_1 = team.teamname;
            //             } else {
            //                 club_2 = team.teamname;
            //             }
            //         }
            //     });
            // } else if(studentData?.teamNames.length === 1) {
            //     const team = studentData.teamNames[0];
            //     if(team.teamtype === 'committee' || team.teamtype === 'aig') {
            //         committee_aig = team.teamname;
            //     } else if(team.teamtype === 'club') {
            //             club_1 = team.teamname;
            //     }
            // }

            let councilSecy = 'None', hr = 'None', cr = 'None', committee_aig = 'None', club_1 = 'None', club_2 = 'None';
            if(studentData.studentDetails.rep_type === 'Student Council' || studentData.studentDetails.rep_type === 'Senate') {
                councilSecy = studentData.studentDetails.rep_position;
            }
            if(studentData.studentDetails.rep_type === 'HR') {
                hr = studentData.studentDetails.rep_position;
            }
            if(studentData.studentDetails.rep_type === 'CR') {
                cr = studentData.studentDetails.rep_position;
            }
            // Normalize teamNames defensively (cap to 2 at UI level but handle 3+ safely from backend)
            const teams = Array.isArray(studentData?.teamNames) ? studentData.teamNames.slice() : [];

            let firstCommitteeOrAIG = null;
            const clubs = [];

            // First pass: pick ONE committee/AIG and up to TWO distinct clubs
            for (const t of teams) {
            if ((t.teamtype === 'committee' || t.teamtype === 'aig') && !firstCommitteeOrAIG) {
                firstCommitteeOrAIG = t.teamname;
            } else if (t.teamtype === 'club') {
                if (!clubs.includes(t.teamname) && clubs.length < 2) clubs.push(t.teamname);
            }
            }

            // Apply CR exception: if CRRep, allow MAX ONE student body (Committee/AIG OR ONE club)
            if (cr && cr !== 'None') {
            if (firstCommitteeOrAIG) {
                // choose committee/AIG, drop all clubs
                committee_aig = firstCommitteeOrAIG;
                club_1 = 'None';
                club_2 = 'None';
            } else {
                // no committee/AIG → keep at most 1 club
                if (clubs.length > 0) club_1 = clubs[0];
                club_2 = 'None';
            }
            } else {
            // Non-CR:
            if (firstCommitteeOrAIG) {
                // committee/AIG + at most ONE club
                committee_aig = firstCommitteeOrAIG;
                if (clubs.length > 0) club_1 = clubs[0];
                club_2 = 'None';
            } else {
                // No committee/AIG → up to TWO clubs
                if (clubs.length > 0) club_1 = clubs[0];
                if (clubs.length > 1) club_2 = clubs[1];
            }
            }

            setInstiFormData({
                specialization1: studentData.studentDetails.specialization1 || '',
                specialization2: studentData.studentDetails.specialization2 || '',
                specialization3: studentData.studentDetails.specialization3 || '',
                interest: studentData.studentDetails.area_of_interest || '',
                stex: studentData.studentDetails.stex_univ || '',
                summers: studentData.studentDetails.summers_company || '',
                summersArea: studentData.studentDetails.summers_functional_area || '',
                finals: studentData.studentDetails.finals_company || '',
                finalsArea: studentData.studentDetails.finals_functional_area || '',
                councilSec: councilSecy,
                CRRep: cr,
                HRRep: hr,
                committeeAIG: committee_aig,
                club1: club_1,
                club2: club_2,
            });

            setProfileFormData({
                nickName: studentData.studentDetails.nickname || '',
                statusMessage: studentData.studentDetails.status_msg || '',
                linkedinURL: studentData.studentDetails.linkedinurl || '',
                personalPage: studentData.studentDetails.personal_page || '',
                aboutMe: studentData.studentDetails.about_me || ''
            });
        }
    }, [studentData]);

    // Handlers for form data
    const handleBasicFormChange = useCallback((name, value) => {
        setBasicFormData(prev => ({ ...prev, [name]: value }));
    }, []);

    const handleEducationFormChange = useCallback((name, value) => {
        setEducationFormData(prev => ({ ...prev, [name]: value }));
    }, []);

    const handleWorkExFormChange = useCallback((name, value) => {
        setWorkExFormData(prev => ({ ...prev, [name]: value }));
    }, []);

    const handleProfileFormChange = useCallback((name, value) => {
        setProfileFormData(prev => ({ ...prev, [name]: value }));
    }, []);

    const handleInstiFormChange = useCallback((name, value) => {
        setInstiFormData(prev => ({ ...prev, [name]: value }));
    }, []);

    const handleProfessorFormChange = useCallback((name, value) => {
        setProfessorFormData(prev => ({ ...prev, [name]: value }));
    }, []);

    // Handlers for form submission
    const handleBasicFormSubmit = useCallback(async () => {
        // Update studentDetails object
        const updatedStudentDetails = {
            ...studentData.studentDetails,
            firstname: basicFormData.firstName,
            middlename: basicFormData.middleName,
            lastname: basicFormData.lastName,
            official_dob: basicFormData.officialDOB,
            batch: basicFormData.batch,
            gender: basicFormData.gender,
            marital_status: basicFormData.maritalStatus,
            actual_dob: basicFormData.actualDOB,
            address: basicFormData.permanentAddress,
            city: basicFormData.city,
            pincode: basicFormData.pincode,
            state: basicFormData.state,
            country: basicFormData.country,
            personal_email: basicFormData.personalEmail,
            mobile_number: basicFormData.mobileNo,
            iiml_room: basicFormData.hostelRoomNo,
            personal_emergency_contact_number: basicFormData.residencePhone,
            iiml_emergency_contact_name: basicFormData.emergencyContactName,
            iiml_emergency_contact_number: basicFormData.emergencyContactPhone
        };
    
        const payload = {
            studentDetails: updatedStudentDetails,
            workExperience: studentData.workExperience,
            teamNames: studentData.teamNames
        };
    
        await submitFormData(payload);
    }, [basicFormData]);

    const handleEducationFormSubmit = useCallback(async () => {
        // Update studentDetails object
        const updatedStudentDetails = {
            ...studentData.studentDetails,
            cat_score: educationFormData.catPercentile,
            tenth_cgpa: educationFormData.marks10th,
            twelfth_cgpa: educationFormData.marks12th,
            grad_degree: educationFormData.gradDegree,
            grad_specialization: educationFormData.gradSpecialization,
            grad_fieldofedu: educationFormData.gradField,
            grad_institute: educationFormData.gradInstitute,
            grad_location: educationFormData.gradInstituteLocation,
            grad_duration: educationFormData.gradDuration,
            grad_cgpa: educationFormData.gradMarks,
            grad_max_cgpa: educationFormData.gradMaxMarks,
            grad_start_month: educationFormData.gradStartMonth,
            grad_start_year: educationFormData.gradStartYear,
            grad_end_month: educationFormData.gradEndMonth,
            grad_end_year: educationFormData.gradEndYear,
            postgrad_degree: educationFormData.postGradDegree,
            postgrad_specialization: educationFormData.postGradSpecialization,
            postgrad_fieldofedu: educationFormData.postGradField,
            postgrad_institute: educationFormData.postGradInstitute,
            postgrad_location: educationFormData.postGradInstituteLocation,
            postgrad_duration: educationFormData.postGradDuration,
            postgrad_cgpa: educationFormData.postGradMarks,
            postgrad_max_cgpa: educationFormData.postGradMaxMarks,
            postgrad_start_month: educationFormData.postGradStart,
            postgrad_start_year: educationFormData.postGradStartYear,
            postgrad_end_month: educationFormData.postGradEndMonth,
            postgrad_end_year: educationFormData.postGradEndYear,
            certification: educationFormData.certification,
            certification_other: educationFormData.certOther,
            acads_additional_info: educationFormData.additionalAcadInfo,
        };

        const payload = {
            studentDetails: updatedStudentDetails,
            workExperience: studentData.workExperience,
            teamNames: studentData.teamNames
        };

        await submitFormData(payload);
    }, [educationFormData]);

    const handleWorkExFormSubmit = useCallback(async () => {
        const updatedWorkExDetails = {
            ...studentData.workExperience,
            total_duration: {
                total_duration: workExFormData.workExDuration
            },
            workExperienceEntries: workExFormData.workExperienceEntries
        };

        const payload = {
            studentDetails: studentData.studentDetails,
            workExperience: updatedWorkExDetails,
            teamNames: studentData.teamNames
        };

        await submitFormData(payload);
        
    }, [workExFormData]);

    const handleProfileFormSubmit = useCallback(async () => {
        // Update studentDetails object
        const updatedStudentDetails = {
            ...studentData.studentDetails,
            about_me: profileFormData.aboutMe,
            linkedinurl: profileFormData.linkedinURL,
            personal_page: profileFormData.personalPage,
            status_msg: profileFormData.statusMessage,
            nickname: profileFormData.nickName,
        };
    
        const payload = {
            studentDetails: updatedStudentDetails,
            workExperience: studentData.workExperience,
            teamNames: studentData.teamNames
        };

        handleFileUpload(profileFormData.profilePic);
    
        await submitFormData(payload);
    }, [profileFormData]);
   
    // const handleInstiFormSubmit = useCallback(async () => {
    //     let rep, pos = '';
    //     if (instiFormData.councilSec && instiFormData.councilSec !== 'None' && instiFormData.councilSec !== '') {
    //         rep = (instiFormData.councilSec === 'Senator' || instiFormData.councilSec === 'CEO') ? 'Senate': 'Student Council';
    //         pos = instiFormData.councilSec;
    //     } else if (instiFormData.HRRep && instiFormData.HRRep !== 'None' && instiFormData.HRRep !== '') {
    //         rep = 'HR';
    //         pos = instiFormData.HRRep;
    //     } else if (instiFormData.CRRep && instiFormData.CRRep !== 'None' && instiFormData.CRRep !== '') {
    //         rep = 'CR';
    //         pos = instiFormData.CRRep;
    //     } 

    //     let teams = [];
    //     if(instiFormData.club1 && instiFormData.club1 !== 'None') {
    //         const temp = teamDetails.find((item) => item.teamname === instiFormData.club1);
    //         teams.push({
    //             teamid: temp.teamid,
    //             teamname: instiFormData.club1,
    //             teamtype: temp.teamtype
    //         });
    //     }
    //     if(instiFormData.club2 && instiFormData.club2 !== 'None' && instiFormData.club1 !== instiFormData.club2) {
    //         const temp = teamDetails.find((item) => item.teamname === instiFormData.club2);
    //         teams.push({
    //             teamid: temp.teamid,
    //             teamname: instiFormData.club2,
    //             teamtype: temp.teamtype
    //         });
    //     }
    //     if(instiFormData.committeeAIG && instiFormData.committeeAIG !== 'None') {
    //         const temp = teamDetails.find((item) => item.teamname === instiFormData.committeeAIG);
    //         teams.push({
    //             teamid: temp.teamid,
    //             teamname: instiFormData.committeeAIG,
    //             teamtype: temp.teamtype
    //         });
    //     }

    //     const updatedStudentDetails = {
    //         ...studentData.studentDetails,
    //         specialization1: instiFormData.specialization1,
    //         specialization2: instiFormData.specialization2,
    //         specialization3: instiFormData.specialization3,
    //         area_of_interest: instiFormData.interest,
    //         stex_univ: instiFormData.stex,
    //         summers_company: instiFormData.summers,
    //         summers_functional_area: instiFormData.summersArea,
    //         finals_company: instiFormData.finals,
    //         finals_functional_area: instiFormData.finalsArea,
    //         rep_type: rep,
    //         rep_position: pos,
    //     };

    //     const payload = {
    //         studentDetails: updatedStudentDetails,
    //         workExperience: studentData.workExperience,
    //         teamNames: teams
    //     };

    //     await submitFormData(payload);
    // }, [instiFormData]);
    
    const handleInstiFormSubmit = useCallback(async () => {
        // Compute rep
        let rep, pos = '';
        if (instiFormData.councilSec && instiFormData.councilSec !== 'None') {
            rep = (instiFormData.councilSec === 'Senator' || instiFormData.councilSec === 'CEO') ? 'Senate' : 'Student Council';
            pos = instiFormData.councilSec;
        } else if (instiFormData.HRRep && instiFormData.HRRep !== 'None') {
            rep = 'HR'; pos = instiFormData.HRRep;
        } else if (instiFormData.CRRep && instiFormData.CRRep !== 'None') {
            rep = 'CR'; pos = instiFormData.CRRep;
        }

        // Build memberships according to rules
        const none = 'None';
        const isCR = rep === 'CR';

        // Fetch team meta (type) from constants for each selected name
        const pick = (name) => {
            const t = teamDetails.find((it) => it.teamname === name);
            return t ? { teamid: t.teamid, teamname: t.teamname, teamtype: t.teamtype } : null;
        };

        const hasCA = instiFormData.committeeAIG && instiFormData.committeeAIG !== none;
        const c1 = instiFormData.club1 && instiFormData.club1 !== none ? instiFormData.club1 : null;
        const c2 = instiFormData.club2 && instiFormData.club2 !== none ? instiFormData.club2 : null;

        let teams = [];

        if (isCR) {
            // CR: allow MAX ONE “student body”: committee/AIG OR ONE club
            if (hasCA) {
            const ca = pick(instiFormData.committeeAIG);
            if (ca) teams.push(ca);
            } else if (c1 || c2) {
            const chosen = pick(c1 || c2);
            if (chosen) teams.push(chosen);
            }
        } else {
            // Non-CR:
            if (hasCA) {
            // committee/AIG + at most ONE club
            const ca = pick(instiFormData.committeeAIG);
            if (ca) teams.push(ca);
            const oneClub = pick(c1 || c2); // prefer club1 if present
            if (oneClub) teams.push(oneClub);
            } else {
            // No committee/AIG → up to TWO clubs
            if (c1 && c2 && c1 === c2) {
                // de-duplicate
                const only = pick(c1);
                if (only) teams.push(only);
            } else {
                if (c1) { const p1 = pick(c1); if (p1) teams.push(p1); }
                if (c2) { const p2 = pick(c2); if (p2) teams.push(p2); }
            }
            }
        }

        // Absolute cap of 2 teamNames in payload (defensive)
        teams = teams.slice(0, 2);

        const updatedStudentDetails = {
            ...studentData.studentDetails,
            specialization1: instiFormData.specialization1,
            specialization2: instiFormData.specialization2,
            specialization3: instiFormData.specialization3,
            area_of_interest: instiFormData.interest,
            stex_univ: instiFormData.stex,
            summers_company: instiFormData.summers,
            summers_functional_area: instiFormData.summersArea,
            finals_company: instiFormData.finals,
            finals_functional_area: instiFormData.finalsArea,
            rep_type: rep,
            rep_position: pos,
        };

        const payload = {
            studentDetails: updatedStudentDetails,
            workExperience: studentData.workExperience,
            teamNames: teams
        };

        await submitFormData(payload);
    }, [instiFormData]);

    const handleProfessorFormSubmit = useCallback(async () => {
        const updatedProfessorDetails = {
            ...studentData,
            firstname: professorFormData.firstName,
            middlename: professorFormData.middleName,
            lastName: professorFormData.lastName,
            gender: professorFormData.gender,
            designation: professorFormData.designation,
            department: professorFormData.department,
            personal_email: professorFormData.personalEmail,
            mobile_number: professorFormData.mobileNo,
            teaching: professorFormData.teaching,
            linkedinurl: professorFormData.linkedinURL,
            about_me: professorFormData.aboutMe
        };

        const payload = {
            professorDetails: updatedProfessorDetails
        }

        handleFileUpload(professorFormData.profilePic);
    
        await submitFormData(payload);
    }, [professorFormData]);

    const submitFormData = async (payload) => {
        try {
            const result = await updateProfileData(payload, userAuthData);
            if (result.success) {
                if(dialogError === null) {
                    console.log("Data updated successfully", payload);
                    handleOpenSuccess();
                    getProfileDetails();
                } 
            } else {
                console.error("Failed to update data", result.error);
                if (typeof result?.error === "string") toast.error(result.error);
                handleOpenError();
            }
        } catch (error) {
            console.error("Error during the update:", error);
            handleOpenError();
        }
    };

    // Handler for profile pic upload
    const handleProfilePhotoUpload = (e) => {
        const file = e.target.files[0];
        setImagePreview(file)
        handleFileUpload(file)
    }

    // Common file upload handler
    const handleFileUpload = (file) => {
        if (file) {
            if (!['image/jpeg', 'image/jpg'].includes(file.type)) {
                setDialogError("File format is not .jpg! Please select a .jpg file.");
                handleOpenError();
            } else if (file.size > 1100 * 1024) { 
                setDialogError("File size exceeds 1MB! Please select a file under 1MB.");
                handleOpenError();
            } else {
                setDialogError(null);
                uploadProfilePic(file, userAuthData).then((result) => {
                    if (result.success) {
                        getProfileDetails();
                        userAuthData.forceRerender();
                        console.log("Image uploaded successfully");
                    } else {
                        console.error("Upload failed:", result.error);
                    }
                });
            }
        }
        
    };

    // Check if image exists
    const [imageExists, setImageExists] = useState(null);
    const personalImagePath = API_URL + `/serve/images/personal/${userAuthData.data.people_id}.jpg`
    const defaultImagePath = API_URL + `/serve/images/default.jpg`

    // Batches PGP42 and ABM23 are not allowed to change their profile picture
    const isProfilePicLocked = /^(pgp42|abm23)/i.test(userAuthData.data.people_id || '');
    useEffect(() => {
        checkImageExists(personalImagePath)
            .then(exists => setImageExists(exists));
    }, [personalImagePath, studentData]);


    useEffect(() => {
        if(!imageFile){
            setPreview(null);
            return;
        }
        const objectURL = URL.createObjectURL(imageFile)
        setPreview(() => objectURL)

        return () => URL.revokeObjectURL(imageFile)
    }, [imageFile])

    const setImagePreview = (file) => {
        if (!['image/jpeg', 'image/jpg'].includes(file.type)) {
            setDialogError("File format is not .jpg! Please select a .jpg file.");
            handleOpenError();
        } else if (file.size > 1100 * 1024) { 
            setDialogError("File size exceeds 1MB! Please select a file under 1MB.");
            handleOpenError();
        } else {
            setImageFile(() => file)
        }
    }

    // Handler for logout
    const navigate = useNavigate();
    const handleLogout = () => {
        userAuthData.logout();
        navigate("/");
    }

    // Render loading & error message
    if (isLoading) {
        return <div className="loading-container card"><div className="box"></div></div>;
    }
    if (error) {
        return <div className="error-container card">
            <p className="icon"><FontAwesomeIcon icon={faCircleExclamation} /></p>
            <h1>Oops!</h1>
            <p className="text">
                Etrigan can't find what you're summoning!
            </p>
            <p className="error-message">{error}</p>
            <Link className="cta-btn" to="../../">Go back to home</Link>
        </div>;
    }

	return (
		<div className="middle-panel">
            <AnimatePresence>
                {showSuccessDialog && <SuccessDialog handleClose={handleCloseSuccess} />}
                {showErrorDialog && <ErrorDialog handleClose={handleCloseError} message={dialogError} />}
            </AnimatePresence>
			<div className="hero-section card">
                <div
                    className="profile-pic-container"
                    onMouseEnter={() => !isProfilePicLocked && setHovered(true)}
                    onMouseLeave={() => setHovered(false)}
                >
                    <img
                        src={preview ? preview : imageExists ? personalImagePath : defaultImagePath}
                        alt="profile-pic"
                        className="profile-pic"
                    />
                    {!isProfilePicLocked && (
                        <>
                            <input
                                type="file"
                                id="profile-pic-upload"
                                style={{ display: 'none' }}
                                onChange={handleProfilePhotoUpload}
                            />
                            {hovered && (
                                <div className="profile-pic-overlay">
                                    <label htmlFor="profile-pic-upload">
                                        <FontAwesomeIcon icon={faPen} />
                                    </label>
                                </div>
                            )}
                        </>
                    )}
                </div>
				<div className="hero-body">
                    {userAuthData.data.type === 'professor' && <>
                        <h1>Welcome, Prof. {studentData.firstname}</h1>
                        <h2 style={{color: '#777777', textTransform: 'lowercase', fontSize: '1rem', marginTop: '5px'}}>{studentData.institute_email}</h2>
                    </>}
                    {userAuthData.data.type === 'student' && <>
                        <h1>Welcome, {studentData.studentDetails.firstname}</h1>
                        <h2>{studentData.studentDetails.peopleid}</h2>
                    </>}
					<a onClick={handleLogout}><span><FontAwesomeIcon icon={faArrowRightFromBracket} /></span> Logout</a>
				</div>
			</div>

			<div className="edit-form">
                <FormContext.Provider value={{
                    basicFormData,
                    educationFormData,
                    workExFormData,
                    profileFormData,
                    instiFormData,
                    professorFormData,
                    handleBasicFormChange,
                    handleEducationFormChange,
                    handleWorkExFormChange,
                    handleProfileFormChange,
                    handleInstiFormChange,
                    handleBasicFormSubmit,
                    handleEducationFormSubmit,
                    handleWorkExFormSubmit,
                    handleProfileFormSubmit,
                    handleInstiFormSubmit,
                    handleProfessorFormChange,
                    handleProfessorFormSubmit
                }}>
                    {userAuthData.data.type === 'professor' && <ProfessorDetailsForm isExpanded={true} />}
                    {userAuthData.data.type === 'student' && <>
                        <EtriganProfileForm isExpanded={true} setImagePreview={setImagePreview} disableImageUpload={isProfilePicLocked} />
                        <BasicDetailsForm />
                        <EducationDetailsForm />
                        <WorkExDetailsForm />
                        <IIMLSpecificForm />
                    </>}
                </FormContext.Provider>
			</div>
		</div>
	);
}
