const specOptions = [
    { value: 0, label: 'Select' },
    { value: 'ABM', label: 'ABM' },
    { value: 'Economics', label: 'Economics' },
    { value: 'Finance', label: 'Finance' },
    { value: 'HR', label: 'HR' },
    { value: 'Marketing', label: 'Marketing' },
    { value: 'Operations', label: 'Operations' },
    { value: 'Strategy', label: 'Strategy' },
    { value: 'IT and Systems', label: 'IT and Systems' }
];

const interestOptions = [
    { value: 0, label: 'Select' },
    { value: 'CSR', label: 'CSR' },
    { value: 'Consulting', label: 'Consulting' },
    { value: 'Entrepreneurship', label: 'Entrepreneurship' },
    { value: 'Finance', label: 'Finance' },
    { value: 'General Management', label: 'General Management' },
    { value: 'HR', label: 'HR' },
    { value: 'Operations', label: 'Operations' },
    { value: 'Other', label: 'Other' },
    { value: 'Product Management', label: 'Product Management' },
    { value: 'Marketing', label: 'Marketing' },
    { value: 'Strategy', label: 'Strategy' }
];

const workExOptions = [
    { value: 0, label: 'Select' },
    { value: 'Consulting', label: 'Consulting' },
    { value: 'Finance', label: 'Finance' },
    { value: 'HR', label: 'HR' },
    { value: 'Product Management', label: 'Product Management' },
    { value: 'Information Technology', label: 'Information Technology' },
    { value: 'Marketing', label: 'Marketing' },
    { value: 'Operations', label: 'Operations' },
    { value: 'Other', label: 'Other' },
    { value: 'Strategy', label: 'Strategy' }
];

const funcAreaOptions = [
    { value: 0, label: 'Select' },
    { value: 'Consulting/Strategy', label: 'Consulting/Strategy' },
    { value: 'Education', label: 'Education' },
    { value: 'Finance', label: 'Finance' },
    { value: 'General Management', label: 'General Management' },
    { value: 'HR', label: 'HR' },
    { value: 'Operations', label: 'Operations' },
    { value: 'Product Management/IT', label: 'Product Management/IT' },
    { value: 'Sales & Marketing', label: 'Sales & Marketing' },
    { value: 'Other', label: 'Other' },
];

const industryOptions = [
    { value: 0, label: 'Select' },
    { value: "Other", label: "Other" },
    { value: "Information Technology", label: "Information Technology" },
    { value: "Banking & Financial Services", label: "Banking & Financial Services" },
    { value: "Oil & Gas", label: "Oil & Gas" },
    { value: "Services", label: "Services" },
    { value: "Manufacturing", label: "Manufacturing" },
    { value: "Metals & Mining", label: "Metals & Mining" },
    { value: "Cement & Construction", label: "Cement & Construction" },
    { value: "Telecommunication", label: "Telecommunication" },
    { value: "Conglomerates", label: "Conglomerates" },
    { value: "Automotive", label: "Automotive" },
    { value: "Engineering & Capital Goods", label: "Engineering & Capital Goods" },
    { value: "Chemicals", label: "Chemicals" },
    { value: "Pharmaceuticals", label: "Pharmaceuticals" },
    { value: "Consumer Durables", label: "Consumer Durables" },
    { value: "Food & Beverages", label: "Food & Beverages" },
    { value: "Tobacco", label: "Tobacco" },
    { value: "Miscellaneous", label: "Miscellaneous" },
    { value: "Consumer Non-durables", label: "Consumer Non-durables" },
    { value: "Utilities", label: "Utilities" },
    { value: "Media & Entertainment", label: "Media & Entertainment" }    
];


const hostelOptions = [
    { value: '0', label: 'Select' },
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3', label: '3' },
    { value: '4', label: '4' },
    { value: '5', label: '5' },
    { value: '6', label: '6' },
    { value: '7', label: '7' },
    { value: '8', label: '8' },
    { value: '9', label: '9' },
    { value: '10', label: '10' },
    { value: '11', label: '11' },
    { value: '12', label: '12' },
    { value: '13', label: '13' },
    { value: '14', label: '14' },
    { value: '15', label: '15' },
    { value: '16', label: '16' },
    { value: '17', label: '17' },
    { value: '18', label: '18' },
];

const HROptions = [
    { value: 'None', label: 'None' },
    { value: 'Hostel 1', label: 'Hostel 1' },
    { value: 'Hostel 2', label: 'Hostel 2' },
    { value: 'Hostel 3', label: 'Hostel 3' },
    { value: 'Hostel 4', label: 'Hostel 4' },
    { value: 'Hostel 5', label: 'Hostel 5' },
    { value: 'Hostel 6', label: 'Hostel 6' },
    { value: 'Hostel 7', label: 'Hostel 7' },
    { value: 'Hostel 8', label: 'Hostel 8' },
    { value: 'Hostel 9', label: 'Hostel 9' },
    { value: 'Hostel 10', label: 'Hostel 10' },
    { value: 'Hostel 11', label: 'Hostel 11' },
    { value: 'Hostel 12', label: 'Hostel 12' },
    { value: 'Hostel 13', label: 'Hostel 13' },
    { value: 'Hostel 14', label: 'Hostel 14' },
    { value: 'Hostel 15', label: 'Hostel 15' },
    { value: 'Hostel 16', label: 'Hostel 16' },
    { value: 'Hostel 17', label: 'Hostel 17' },
    { value: 'Hostel 18', label: 'Hostel 18' },
];

const electedRepOptions = [
    { value: "None", "label": "None" },
    { value: 'President', label: 'President' },
    { value: 'Treasurer', label: 'Treasurer' },
    { value: 'Academic Secretary', label: 'Academic Secretary' },
    { value: 'Cultural And Media Secretary', label: 'Cultural And Media Secretary' },
    { value: 'Events Secretary', label: 'Events Secretary' },
    { value: 'Infrastructure Secretary', label: 'Infrastructure Secretary' },
    { value: 'Mess Secretary', label: 'Mess Secretary' },
    { value: 'Sports Secretary', label: 'Sports Secretary' },
    { value: 'Senator', label: 'Senator' },
    { value: 'CEO', label: 'CEO' }
];

const CROptions = [
    { value: 'None', label: 'None' },
    { value: 'ABM-I', label: 'ABM-I' },
    { value: 'CR-Section A', label: 'CR-Section A' },
    { value: 'CR-Section B', label: 'CR-Section B' },
    { value: 'CR-Section C', label: 'CR-Section C' },
    { value: 'CR-Section D', label: 'CR-Section D' },
    { value: 'CR-Section E', label: 'CR-Section E' },
    { value: 'CR-Section F', label: 'CR-Section F' },
    { value: 'CR-Section G', label: 'CR-Section G' },
    { value: 'CR-Section H', label: 'CR-Section H' },
    { value: 'CR-Section I', label: 'CR_Section I' },
    { value: 'Term 4 ABM All Courses', label: 'Term 4 ABM All Courses' },
    { value: 'Term 5 ABM All Courses', label: 'Term 5 ABM All Courses' },
    { value: 'Term 6 ABM All Courses', label: 'Term 6 ABM All Courses' },
]

const stexOptions = [
    { value: 'N/A', label: 'N/A' },
    { value: 'Bocconi, Italy', label: 'Bocconi, Italy' },
    { value: 'CBS, Denmark', label: 'CBS, Denmark' },
    { value: 'EM Strasbourg, France', label: 'EM Strasbourg, France' },
    { value: 'EMLYON Business School', label: 'EMLYON Business School' },
    { value: 'ESC, Toulouse', label: 'ESC, Toulouse' },
    { value: 'ESSEC, France', label: 'ESSEC, France' },
    { value: 'FBS, France', label: 'FBS, France' },
    { value: 'HHL, Germany', label: 'HHL, Germany' },
    { value: 'La Rochelle, France', label: 'La Rochelle, France' },
    { value: 'McMaster, Canada', label: 'McMaster, Canada' },
    { value: 'MIP, Italy', label: 'MIP, Italy' },
    { value: 'Neoma, France', label: 'Neoma, France' },
    { value: 'Reims Management School, France', label: 'Reims Management School, France' },
    { value: 'St. Gallens, Switzerland', label: 'St. Gallens, Switzerland' },
    { value: 'TEM, France', label: 'TEM, France' },
    { value: 'UCL, Belgium', label: 'UCL, Belgium' },
    { value: 'University Jean Monnet, France', label: 'University Jean Monnet, France' }
];

const committeeOptions = [
    { "value": "None", "label": "None" },
    { "value": "Three.Four", "label": "3.4 Group" },
    { "value": "Abhivyakti", "label": "Abhivyakti" },
    { "value": "ArtStrokes", "label": "Art Strokes" },
    { "value": "RandomWalk", "label": "Random Walk" },
    { "value": "CrackTank", "label": "Crack Tank" },
    { "value": "Credence", "label": "Credence Capital" },
    { "value": "FortyTwo", "label": "Forty Two" },
    { "value": "LLC", "label": "Lucknow Laughter Club" },
    { "value": "PPC", "label": "Public Policy Club" },
    { "value": "qcomm", "label": "Quizzing Commoners" },
    { "value": "Rang", "label": "Rang" },
    { "value": "RightAngles", "label": "Right Angles" },
    { "value": "SpicMacay", "label": "Spic Macay" },
    { "value": "TailsnTales", "label": "Tails & Tales" },
    { "value": "Toastmasters", "label": "The Orators Circle" },
    { "value": "ACom", "label": "Academic Committee" },
    { "value": "Alumni", "label": "Alumni Committee" },
    { "value": "Bhavishya", "label": "Bhavishya" },
    { "value": "Culturals", "label": "Cultural Committee" },
    { "value": "ECell", "label": "E Cell" },
    { "value": "IIC", "label": "Industry Interaction Cell" },
    { "value": "IAC", "label": "Infrastructure & Audit Committee" },
    { "value": "manfest", "label": "Manfest-Varchasva" },
    { "value": "media", "label": "MCC" },
    { "value": "iimlmess", "label": "Mess Committee" },
    { "value": "Placemen", "label": "Placement Committee" },
    { "value": "Sports", "label": "Sports Committee" },
    { "value": "intexchange", "label": "Stex Committee" },
    { "value": "Disha", "label": "Team Disha" },
    { "value": "Ignicion", "label": "Team Ignicion" },
    { "value": "SynapsE", "label": "Team SynapsE" },
    { "value": "BizTech", "label": "BizTech" },
    { "value": "CSC", "label": "Consulting & Strategy Club" },
    { "value": "Helics", "label": "HELICS" },
    { "value": "IGFAB", "label": "IGFAB" },
    { "value": "OIG", "label": "OIG" },
    { "value": "PRISM", "label": "Prism" },
    { "value": "SIGFI", "label": "Sigfi" },
]

const clubOptions = [
    { "value": "None", "label": "None" },
    { "value": "Three.Four", "label": "3.4 Group" },
    { "value": "Abhivyakti", "label": "Abhivyakti" },
    { "value": "Art Strokes", "label": "Art Strokes" },
    { "value": "Random Walk", "label": "Random Walk" },
    { "value": "Credence Capital", "label": "Credence Capital" },
    { "value": "Forty Two", "label": "Forty Two" },
    { "value": "Lucknow Laughter Club", "label": "Lucknow Laughter Club" },
    { "value": "Public Policy Club", "label": "Public Policy Club" },
    { "value": "Quizzing Commoners", "label": "Quizzing Commoners" },
    { "value": "Rang", "label": "Rang" },
    { "value": "Right Angles", "label": "Right Angles" },
    { "value": "Spic Macay", "label": "Spic Macay" },
    { "value": "Tails & Tales", "label": "Tails & Tales" },
    { "value": "The Orators Circle", "label": "The Orators Circle" }
];

const committeeAIGOptions = [
    { "value": "None", "label": "None" },
    { "value": "Academic Committee", "label": "Academic Committee (ACom)" },
    { "value": "Alumni Committee", "label": "Alcom" },
    { "value": "Bhavishya", "label": "Bhavishya" },
    { "value": "Cultural Committee", "label": "Cultural Committee" },
    { "value": "E-Cell", "label": "E Cell" },
    { "value": "Industry Interaction Cell", "label": "Industry Interaction Cell" },
    { "value": "Infrastructure & Audit Committee", "label": "Infrastructure & Audit Committee" },
    { "value": "Manfest Varchasva", "label": "Manfest-Varchasva" },
    { "value": "MCC", "label": "MCC" },
    { "value": "Mess Committee", "label": "Mess Committee" },
    { "value": "Placement Committee", "label": "Placement Committee" },
    { "value": "Sports Committee", "label": "Sports Committee" },
    { "value": "Stex Committee", "label": "Stex Committee" },
    { "value": "Team Disha", "label": "Team Disha" },
    { "value": "Team SynapsE", "label": "Team SynapsE" },
    { "value": "BizTech", "label": "BizTech" },
    { "value": "Crack Tank", "label": "Crack Tank" },
    { "value": "CSC", "label": "Consulting & Strategy Club" },
    { "value": "Helics", "label": "HELICS" },
    { "value": "IGFAB", "label": "IGFAB" },
    { "value": "Operation Interest Group", "label": "OIG" },
    { "value": "PRISM", "label": "Prism" },
    { "value": "SIGFI", "label": "Sigfi" }  
]

const teamDetails = [
    { teamid: 'three.four', teamname: 'Three.Four', teamtype: 'club' },
    { teamid: 'abhivyakti', teamname: 'Abhivyakti', teamtype: 'club' },
    { teamid: 'artstrokes', teamname: 'Art Strokes', teamtype: 'club' },
    { teamid: 'randomwalk', teamname: 'Random Walk', teamtype: 'club' },
    { teamid: 'credence', teamname: 'Credence Capital', teamtype: 'club'},
    { teamid: 'fortytwo', teamname: 'Forty Two', teamtype: 'club' },
    { teamid: 'llc', teamname: 'Lucknow Laughter Club', teamtype: 'club'},
    { teamid: 'ppc', teamname: 'Public Policy Club', teamtype: 'club'},
    { teamid: 'qcomm', teamname: 'Quizzing Commonners', teamtype: 'club'},
    { teamid: 'rang', teamname: 'Rang', teamtype: 'club' },
    { teamid: 'rightangles', teamname: 'Right Angles', teamtype: 'club'},
    { teamid: 'spicmacay', teamname: 'Spic Macay', teamtype: 'club' },
    { teamid: 'tailsntales', teamname: 'Tails & Tales', teamtype: 'club'},
    { teamid: 'toastmasters', teamname: 'The Orators Circle', teamtype: 'club'},

    { teamid: 'acom', teamname: 'Academic Committee', teamtype: 'committee' },
    { teamid: 'alumni', teamname: 'Alumni Committee', teamtype: 'committee' },
    { teamid: 'bhavishya', teamname: 'Bhavishya', teamtype: 'committee' },
    { teamid: 'culturals', teamname: 'Cultural Committee', teamtype: 'committee'},
    { teamid: 'ecell', teamname: 'E-Cell', teamtype: 'committee' },
    { teamid: 'iic', teamname: 'Industry Interaction Cell', teamtype: 'committee'},
    { teamid: 'iac', teamname: 'Infrastructure & Audit Committee', teamtype: 'committee'},
    { teamid: 'manfest', teamname: 'Manfest Varchasva', teamtype: 'committee'},
    { teamid: 'media', teamname: 'MCC', teamtype: 'committee' },
    { teamid: 'iimlmess', teamname: 'Mess Committee', teamtype: 'committee'},
    { teamid: 'placemen', teamname: 'Placement Committee', teamtype: 'committee'},
    { teamid: 'sports', teamname: 'Sports Committee', teamtype: 'committee'},
    { teamid: 'intexchange', teamname: 'Student Exchange', teamtype: 'committee'},
    { teamid: 'disha', teamname: 'Team Disha', teamtype: 'committee' },
    { teamid: 'ignicion', teamname: 'Team Ignicion', teamtype: 'committee'},
    { teamid: 'synapse', teamname: 'Team SynapsE', teamtype: 'committee' },

    { teamid: 'biztech', teamname: 'BizTech', teamtype: 'aig' },
    { teamid: 'cracktank', teamname: 'Crack Tank', teamtype: 'aig' },
    { teamid: 'csc', teamname: 'CSC', teamtype: 'aig'},
    { teamid: 'helics', teamname: 'Helics', teamtype: 'aig' },
    { teamid: 'igfab', teamname: 'IGFAB', teamtype: 'aig' },
    { teamid: 'oig', teamname: 'Operation Interest Group', teamtype: 'aig' },
    { teamid: 'prism', teamname: 'PRISM', teamtype: 'aig' },
    { teamid: 'sigfi', teamname: 'SIGFI', teamtype: 'aig' }
];

const degreeOptions = [
    { value: "B.Tech", label: "B.Tech" },
    { value: "B.E.", label: "B.E." },
    { value: "B.E.(H)", label: "B.E.(H)" },
    { value: "B.Arch.", label: "B.Arch." },
    { value: "B.Pharm.", label: "B.Pharm." },
    { value: "B.Com.", label: "B.Com." },
    { value: "B.Com.(H)", label: "B.Com.(H)" },
    { value: "B.FTech", label: "B.FTech" },
    { value: "B.Sc.", label: "B.Sc." },
    { value: "B.Sc.(H)", label: "B.Sc.(H)" },
    { value: "B.Sc.(Agriculture)", label: "B.Sc.(Agriculture)" },
    { value: "B.Sc.(Food Technology)", label: "B.Sc.(Food Technology)" },
    { value: "B.Sc.(Dairy Technology)", label: "B.Sc.(Dairy Technology)" },
    { value: "B.Sc.(Horticulture)", label: "B.Sc.(Horticulture)" },
    { value: "B.A.", label: "B.A." },
    { value: "B.A.(H)", label: "B.A.(H)" },
    { value: "BBA", label: "BBA" },
    { value: "BCA", label: "BCA" },
    { value: "Bachelor of Management Studies", label: "Bachelor of Management Studies" },
    { value: "Bachelor of Information Technology", label: "Bachelor of Information Technology" },
    { value: "MBBS", label: "MBBS" },
    { value: "Dental", label: "Dental" },
    { value: "Bachelor of Veterinary Science and AH", label: "Bachelor of Veterinary Science and AH" },
    { value: "Integrated M.Sc.Tech", label: "Integrated M.Sc.Tech" },
    { value: "[ Other ]", label: "[ Other ]"}
];

const gradSpecializationOptions = [
    { value: "None", label: "None" },
    { value: "Accounting & Finance", label: "Accounting & Finance" },
    { value: "Aerospace Engineering", label: "Aerospace Engineering" },
    { value: "Agricultural Engineering", label: "Agricultural Engineering" },
    { value: "Automobile Engineering", label: "Automobile Engineering" },
    { value: "Ceramics", label: "Ceramics" },
    { value: "Chemical Engineering", label: "Chemical Engineering" },
    { value: "Civil Engineering", label: "Civil Engineering" },
    { value: "Commerce", label: "Commerce" },
    { value: "Computer Science and Engineering", label: "Computer Science and Engineering" },
    { value: "Cosmetic Technology", label: "Cosmetic Technology" },
    { value: "Dairy Technology", label: "Dairy Technology" },
    { value: "Economics", label: "Economics" },
    { value: "Electrical Engineering", label: "Electrical Engineering" },
    { value: "Electrical and Electronics Engineering", label: "Electrical and Electronics Engineering" },
    { value: "Electronics and Communications Engineering", label: "Electronics and Communications Engineering" },
    { value: "Energy Engineering", label: "Energy Engineering" },
    { value: "Environmental Engineering", label: "Environmental Engineering" },
    { value: "Finance", label: "Finance" },
    { value: "History", label: "History" },
    { value: "Industrial Engineering", label: "Industrial Engineering" },
    { value: "Information Technology", label: "Information Technology" },
    { value: "Instrumentation and Controls", label: "Instrumentation and Controls" },
    { value: "Management Accounting", label: "Management Accounting" },
    { value: "Manufacturing Science and Engineering", label: "Manufacturing Science and Engineering" },
    { value: "Marketing", label: "Marketing" },
    { value: "Mathematics", label: "Mathematics" },
    { value: "Mechanical Engineering", label: "Mechanical Engineering" },
    { value: "Metallurgical Engineering", label: "Metallurgical Engineering" },
    { value: "Naval Architecture and Ocean Engineering", label: "Naval Architecture and Ocean Engineering" },
    { value: "Printing and Packaging Technology", label: "Printing and Packaging Technology"},
    { value: "Paper Technology", label: "Paper Technology" },
    { value: "Physics", label: "Physics" },
    { value: "Production Engineering", label: "Production Engineering" },
    { value: "Taxation", label: "Taxation" },
    { value: "Zoology", label: "Zoology" },
    { value: "Other", label: "Other" },
];

const fieldOfEduOptions = [
    { value: "None", label: "None" },
    { value: "Arts", label: "Arts" },
    { value: "Commerce", label: "Commerce" },
    { value: "Engineering", label: "Engineering" },
    { value: "Management", label: "Management" },
    { value: "Medical", label: "Medical" },
    { value: "Science", label: "Science" },
    { value: "[ Other ]", label: "[ Other ]" }
];


const stateOptions = [
    {"value":"0","label":"Select"},
    {"value":"Andaman and Nicobar Islands","label":"Andaman and Nicobar Islands"},
    {"value":"Andhra Pradesh","label":"Andhra Pradesh"},
    {"value":"Arunachal Pradesh","label":"Arunachal Pradesh"},
    {"value":"Assam","label":"Assam"},
    {"value":"Bihar","label":"Bihar"},
    {"value":"Chandigarh","label":"Chandigarh"},
    {"value":"Chhattisgarh","label":"Chhattisgarh"},
    {"value":"Daman and Diu","label":"Daman and Diu"},
    {"value":"Dara and Nagar Haveli","label":"Dara and Nagar Haveli"},
    {"value":"Delhi","label":"Delhi"},{"value":"Goa","label":"Goa"},
    {"value":"Gujarat","label":"Gujarat"},{"value":"Haryana","label":"Haryana"},
    {"value":"Himachal Pradesh","label":"Himachal Pradesh"},
    {"value":"Jammu and Kashmir","label":"Jammu and Kashmir"},
    {"value":"Jharkhand","label":"Jharkhand"},
    {"value":"Karnataka","label":"Karnataka"},
    {"value":"Kerala","label":"Kerala"},
    {"value":"Lakshadweep","label":"Lakshadweep"},
    {"value":"Madhya Pradesh","label":"Madhya Pradesh"},
    {"value":"Maharashtra","label":"Maharashtra"},
    {"value":"Manipur","label":"Manipur"},
    {"value":"Meghalaya","label":"Meghalaya"},
    {"value":"Mizoram","label":"Mizoram"},
    {"value":"Nagaland","label":"Nagaland"},
    {"value":"Orissa","label":"Orissa"},
    {"value":"Pondicherry","label":"Pondicherry"},
    {"value":"Punjab","label":"Punjab"},
    {"value":"Rajasthan","label":"Rajasthan"},
    {"value":"Sikkim","label":"Sikkim"},
    {"value":"Tamil Nadu","label":"Tamil Nadu"},
    {"value":"Telangana","label":"Telangana"},
    {"value":"Tripura","label":"Tripura"},
    {"value":"Uttaranchal","label":"Uttaranchal"},
    {"value":"Uttar Pradesh","label":"Uttar Pradesh"},
    {"value":"West Bengal","label":"West Bengal"}
]

function makeDaysOptions() {
    let obj = [
        {value : '0', label : "Select"},
    ];

    for(let i=1; i <= 31; i++) {
        obj.push({value : `${i}`, label : `${i}`})
    }
    return obj;
}

const dayOptions = makeDaysOptions();

function makeMonthOptions() {
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    let obj = [
        {value : '0', label : "Select"},
    ];

    for(let i=0; i < months.length; i++) {
        obj.push({value : months[i], label : months[i]})
    }
    return obj;
}
const monthOptions = makeMonthOptions();

function makeYearOptions() {
    const yearOptions = [{value : '0', label : "Select"},];
    for (let year = 1980; year <= 2030; year++) {
        yearOptions.push({ value: year, label: year.toString() });
    }

    return yearOptions;
}
const yearOptions = makeYearOptions();

const searchQueryInit = {
    name: '',
    roll: '',
    // workex : '',
    // grad : '',
    room: '',
    gradinsti: '',
    hostel: '',
    state: '',
    committee: '',
    class_rep: '',
    city: '',
    mobile: '',
    summers: '',
    workex: '',
    day_dob: '',
    month_dob: '',
    spec1: '',
    spec2: '',
    spec_cond: '',
    elective_name: '',
    summers_functional_area: '',
}

const departmentOptions = [
    { value: "0", label: "Select" },
    { value: "Decision Sciences", label: "Decision Sciences" },
    { value: "Finance and Accounting", label: "Finance and Accounting" },
    { value: "Strategy Management", label: "Strategy Management" },
    { value: "Marketing", label: "Marketing" },
    { value: "Human Resource Management", label: "Human Resource Management" },
    { value: "IT and Systems", label: "IT and Systems" },
    { value: "Business Sustainability", label: "Business Sustainability" },
    { value: "Agribusiness Management", label: "Agribusiness Management" },
    { value: "Business Environment", label: "Business Environment" },
    { value: "Operations Management", label: "Operations Management" },
    { value: "Communication", label: "Communication" },
    { value: "Legal Management", label: "Legal Management" },
    { value: "Other", label: "Other" },
];

export { searchQueryInit, hostelOptions, specOptions, interestOptions, workExOptions, funcAreaOptions, electedRepOptions, CROptions, HROptions, stexOptions, committeeOptions, committeeAIGOptions, clubOptions, teamDetails, stateOptions, dayOptions, monthOptions, yearOptions, degreeOptions, gradSpecializationOptions, fieldOfEduOptions, departmentOptions, industryOptions };