import './Downloads.scss';
import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { faDownload, faPenToSquare } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import AuthContext from '../../../context/AuthContext';
import { downloadProtectedFile } from '../../../apis';

// Files live in private/downloads on the server and are only served to logged-in users
// (see server/routes/downloads.js). `file` must match the file name there exactly.
// Other files kept in that folder (unlisted here): older EAD/reimbursement/travel forms,
// IIMLTELD.xls, IIMLNC.xlsx, Committee Contacts.xlsx, PGP1/PGP2_Contact_Details.xlsx,
// GST-Certificate.pdf, Net Transfer Details.pdf.
const FILES = [
    { name: "PGP Manual", file: "PGP_Manual_2025-27.pdf" },
    { name: "IIML Constitution", file: "IIML_Constitution_December_2023_Update.pdf" },
    { name: "Academic Calendar", file: "PGP_Academic_Calendar_2025-2026.pdf" },
    { name: "Events Calendar", file: "Events_Calendar_2026-27.pdf" },
    { name: "Annual Budget", file: "Budget_Summary_2026-27.pdf" },
    { name: "Student Bodies Handbook", file: "HandBook.pdf" },
    { name: "Guest House Booking Form", file: "Guest_House_Booking_Form.pdf" },
    { name: "EAD Approval Form", file: "EAD_Approval_ Form_2026.docx" },
    { name: "Reimbursement EAD", file: "REIMBURSEMENT_EAD.docx" },
    { name: "Reimbursement of Travel", file: "Reimbursement_of_Travel.docx" },
    { name: "Fund Rules", file: "Fund_Rules_2022-23.docx" },
    { name: "Travel Competition Approval Form", file: "Travel_Competition_Approval_Form.docx" },
];

const FILL_ONLINE = [
    { name: "Fill EAD Approval Form online", to: "/ead/new/approval" },
    { name: "Fill Reimbursement EAD online", to: "/ead/new/reimbursement" },
    { name: "My EAD Forms", to: "/ead" },
];

const Downloads = () => {
    const userAuthData = useContext(AuthContext);
    const isStudent = userAuthData?.data?.type === 'student';
    const [busy, setBusy] = useState(null);

    const onDownload = async (item) => {
        if (busy) return;
        setBusy(item.file);
        const res = await downloadProtectedFile(item.file, userAuthData);
        setBusy(null);
        if (!res.success) toast.error(`${item.name}: ${res.error}`);
    };

    return (
        <div id="downloads-table">
           <h3 className="heading"><span><FontAwesomeIcon icon={faDownload} /></span>Downloads</h3>
           <div className="download-container">
               {FILES.map((item) => (
                   <div key={item.file} className='row'>
                       <span className='link-to-download'>
                           <button
                               type="button"
                               className={`download-link${busy === item.file ? ' is-busy' : ''}`}
                               onClick={() => onDownload(item)}
                               disabled={!!busy && busy !== item.file}
                               aria-busy={busy === item.file}
                           >
                               {item.name}{busy === item.file ? ' …' : ''}
                           </button>
                       </span>
                   </div>
               ))}
           </div>
           {isStudent && <>
               <div className="seperator"></div>
               <h3 className="heading fill-online-heading"><span><FontAwesomeIcon icon={faPenToSquare} /></span>Fill Online</h3>
               <div className="download-container">
                   {FILL_ONLINE.map((item) => (
                       <div key={item.to} className='row'>
                           <span className='link-to-download'>
                               <Link to={item.to}>{item.name}</Link>
                           </span>
                       </div>
                   ))}
               </div>
           </>}
        </div>
    );
};

export default Downloads;
