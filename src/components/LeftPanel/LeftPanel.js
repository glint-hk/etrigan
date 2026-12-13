import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ReactComponent as Close } from "./../../assets/cross.svg";
import { useClickOutside } from "../utilities";
import "./LeftPanel.scss";
import { useRef, useContext, useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import Dropdown from "../../common/Dropdown2/Dropdown";
import AuthContext from "../../context/AuthContext";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRightFromBracket, faArrowUpRightFromSquare, faHeart, faUser } from '@fortawesome/free-solid-svg-icons';
import { API_URL, checkImageExists, fetchEADRole } from "../../apis.js"
import { logEvent } from "../../ga";

export default function LeftPanel(props) {

    const userAuthData = useContext(AuthContext);
    const profileId = userAuthData?.data?.people_id;
    const name = userAuthData?.data?.display_name;
    const showCCAs = userAuthData?.data?.type === "professor" ? false : true;

    const { closeDrawer, addClass } = props;
    const wrapperRef = useRef("navbar")

    useClickOutside(wrapperRef, () => {
        closeDrawer && closeDrawer();
    });

    const handleCloseDrawer = () => {
        if (closeDrawer) {
            closeDrawer();
        }
    }; 
    
    // Handler for logout
    const navigate = useNavigate();
    const handleLogout = () => {
        userAuthData.logout();
        handleCloseDrawer();
        navigate("/");
    }

    // Check if image exists
    const [imageExists, setImageExists] = useState(null);
    const [pcommImageExists, setPcommImageExists] = useState(null);
    const [ccaImageExists, setCCAImageExists] = useState(null);
    const defaultImagePath = API_URL + `/serve/images/default.jpg`
    const pcommImagePath = API_URL + `/serve/images/pcomm/${profileId}.jpg`
    const personalImagePath = API_URL + `/serve/images/personal/${profileId}.jpg`
    const ccaImagePath = API_URL + `/serve/images/cca/${profileId}.jpg`
    const defaultCCAImagePath = API_URL + `/serve/images/default_team.jpg`
    
    useEffect(() => {
        checkImageExists(personalImagePath)
            .then(exists => setImageExists(exists));
        checkImageExists(pcommImagePath)
            .then(exists => setPcommImageExists(exists));
        checkImageExists(ccaImagePath)
            .then(exists => setCCAImageExists(exists));
    }, [personalImagePath, pcommImagePath, ccaImagePath, profileId]);

    // Student Council role mailboxes and the SA Office get the EAD inbox
    // (the SA Office's account is an older faculty-type one, so this can't go by account type)
    const [eadRole, setEadRole] = useState(null);
    useEffect(() => {
        if (!userAuthData?.data?.access_token || userAuthData?.data?.type === 'student') return;
        let cancelled = false;
        fetchEADRole(userAuthData).then((res) => { if (!cancelled && res?.success) setEadRole(res.data); });
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userAuthData?.data?.access_token]);

    const panelVariants = {
        hidden: { x: "-10%", opacity: 1 },
        visible: { x: 0, opacity: 1, transition: { duration: 0.2, ease: "easeInOut" } },
        exit: { x: "-10%", opacity: 1, transition: { duration: 0.2, ease: "easeInOut" } }
    };

    // GA logs
    const handleMyProfileClick = () => {
        logEvent('Navigation', 'Click', 'My Profile');
        handleCloseDrawer();
      };
    
      const handleTeamSynapseClick = () => {
        logEvent('Navigation', 'Click', 'Team Synapse');
        handleCloseDrawer();
      };

    return (
        <motion.div
            id="leftPanel"
            className={"card " + addClass}
            ref={wrapperRef}
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
        >
            {closeDrawer && <div className="close-button" onClick={closeDrawer}> <Close width={30} /> </div>}
            <div className="panel">
                {closeDrawer ? <section className="lp-section special">
                <div className="profile-button-container">
                                    <div className="profile-button-inner">
                                        <div className="profile-photo">
                                            {
                                                userAuthData?.data?.type === 'team' ? <img src={ccaImageExists ? ccaImagePath : defaultCCAImagePath } alt="profile-pic" className="profile-photo" /> : 
                                                <img src={imageExists ? personalImagePath : pcommImageExists ? pcommImagePath : defaultImagePath } 
                                                    alt="profile-pic" 
                                                    className="profile-photo" />
                                            }
                                        </div>
                                        <div className="profile-info">
                                            <h1>{name}</h1>
                                            {(userAuthData.data?.type === 'professor' || userAuthData.data?.type === 'team') && 
                                                <p className="pgpid" style={{color: '#777777', textTransform: 'lowercase', fontSize: '.9rem'}}>{userAuthData.data.email}</p>}
                                            {userAuthData.data?.type === 'student' && <p className="pgpid">{profileId}</p>}
                                        </div>
                                    </div>
                                    <motion.div className="options-container"
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.2 }}>

                                        <Link to={`/me`} onClick={handleMyProfileClick}><span><FontAwesomeIcon icon={faUser} /></span> My Profile</Link>
                                        <a onClick={handleLogout}><span><FontAwesomeIcon icon={faArrowRightFromBracket} /></span> Logout</a>
                                    </motion.div>
                                </div>    
                </section> : <></>}
                <section className="lp-section">
                    <ul>
                        <Link to={"/"} onClick={handleCloseDrawer}><li className="lp-option">Home</li></Link>
                        {userAuthData?.data?.type === 'team' ? <>
                            <Link className="links" to={`/cca/${userAuthData?.data?.people_id}`} onClick={handleCloseDrawer}><li className="lp-option">View Page</li></Link> 
                            <Link to={"/editccaprofile"} onClick={handleCloseDrawer}><li className="lp-option">Edit Details</li></Link>
                        </>
                        : userAuthData?.data?.type === 'office' ? <></> : <>
                            {!closeDrawer ? <Link to={"/me"} onClick={handleMyProfileClick}><li className="lp-option">My Profile</li></Link> : <></> }
                        </>}
                        {userAuthData?.data?.type === 'student' && <Link to={"/ead"} onClick={handleCloseDrawer}><li className="lp-option">EAD Forms</li></Link>}
                        {/* Student Council role mailboxes and the SA Office */}
                        {eadRole && <Link to={"/ead/inbox"} onClick={handleCloseDrawer}><li className="lp-option">EAD Inbox</li></Link>}
                    </ul>
                </section>
                <section className="lp-section">
                    <ul>
                        <li className="lp-option">
                            <Dropdown title="Elected Bodies">
                                <li><Link className="links" to={"/representative/hostelreps"} onClick={handleCloseDrawer}>Hostel Representatives</Link></li>
                                <li><Link className="links" to={"/representative/studentcouncil"} onClick={handleCloseDrawer}>Student Council</Link></li>
                                <li><Link className="links" to={"/representative/senate"} onClick={handleCloseDrawer}>Senate</Link></li>
                            </Dropdown>
                        </li>
                        <li className="lp-option">
                            <Dropdown title="Committees">
                                <li><Link className="links" to={"/cca/acom"} onClick={handleCloseDrawer}>Academic Committee (ACom)</Link></li>
                                <li><Link className="links" to={"/cca/alumni"} onClick={handleCloseDrawer}>Alumni Committee</Link></li>
                                <li><Link className="links" to={"/cca/bhavishya"} onClick={handleCloseDrawer}>Bhavishya</Link></li>
                                <li><Link className="links" to={"/cca/culturals"} onClick={handleCloseDrawer}>Cultural Committee</Link></li>
                                <li><Link className="links" to={"/cca/ecell"} onClick={handleCloseDrawer}>E Cell</Link></li>
                                <li><Link className="links" to={"/cca/iic"} onClick={handleCloseDrawer}>Industry Interaction Cell (IIC)</Link></li>
                                <li><Link className="links" to={"/cca/iac"} onClick={handleCloseDrawer}>Infrastructure and Audit Committee (IAC)</Link></li>
                                <li><Link className="links" to={"/cca/manfest"} onClick={handleCloseDrawer}>Manfest-Varchasva</Link></li>
                                <li><Link className="links" to={"/cca/media"} onClick={handleCloseDrawer}>MCC</Link></li>
                                <li><Link className="links" to={"/cca/iimlmess"} onClick={handleCloseDrawer}>Mess Committee</Link></li>
                                {showCCAs && <li><Link className="links" to={"/cca/placemen"} onClick={handleCloseDrawer}>Placement Committee</Link></li>}
                                <li><Link className="links" to={"/cca/sports"} onClick={handleCloseDrawer}>Sports Committee</Link></li>
                                <li><Link className="links" to={"/cca/intexchange"} onClick={handleCloseDrawer}>Student Exchange</Link></li>
                                <li><Link className="links" to={"/cca/disha"} onClick={handleCloseDrawer}>Team Disha</Link></li>
                                <li><Link className="links" to={"/cca/synapse"} onClick={handleTeamSynapseClick}>Team SynapsE</Link></li>
                                <li><Link className="links" to={"/cca/crc"} onClick={handleCloseDrawer}>Corporate Relations Committee</Link></li>
                            </Dropdown>
                        </li>
                        <li className="lp-option">
                            <Dropdown title="AIGs">
                                <li><Link className="links" to={"/cca/biztech"} onClick={handleCloseDrawer}>BizTech</Link></li>
                                <li><Link className="links" to={"/cca/cracktank"} onClick={handleCloseDrawer}>Crack Tank</Link></li>
                                <li><Link className="links" to={"/cca/csc"} onClick={handleCloseDrawer}>CSC</Link></li>
                                <li><Link className="links" to={"/cca/helics"} onClick={handleCloseDrawer}>Helics</Link></li>
                                <li><Link className="links" to={"/cca/igfab"} onClick={handleCloseDrawer}>IGFAB</Link></li>
                                <li><Link className="links" to={"/cca/oig"} onClick={handleCloseDrawer}>OIG</Link></li>
                                <li><Link className="links" to={"/cca/prism"} onClick={handleCloseDrawer}>Prism</Link></li>
                                <li><Link className="links" to={"/cca/sigfi"} onClick={handleCloseDrawer}>Sigfi</Link></li>
                            </Dropdown>
                        </li>
                        <li className="lp-option">
                            <Dropdown title="Clubs">
                                <li><Link className="links" to={"/cca/three.four"} onClick={handleCloseDrawer}>3.4 Group</Link></li>
                                <li><Link className="links" to={"/cca/abhivyakti"} onClick={handleCloseDrawer}>Abhivyakti</Link></li>
                                <li><Link className="links" to={"/cca/artstrokes"} onClick={handleCloseDrawer}>Art Strokes</Link></li>
                                <li><Link className="links" to={"/cca/randomwalk"} onClick={handleCloseDrawer}>Random Walk</Link></li>
                                <li><Link className="links" to={"/cca/credence"} onClick={handleCloseDrawer}>Credence Capital</Link></li>
                                <li><Link className="links" to={"/cca/fortytwo"} onClick={handleCloseDrawer}>Forty Two</Link></li>
                                <li><Link className="links" to={"/cca/llc"} onClick={handleCloseDrawer}>Lucknow Laughter Club</Link></li>
                                <li><Link className="links" to={"/cca/ppc"} onClick={handleCloseDrawer}>Public Policy Club</Link></li>
                                <li><Link className="links" to={"/cca/qcomm"} onClick={handleCloseDrawer}>Quizzing Commoners</Link></li>
                                <li><Link className="links" to={"/cca/rang"} onClick={handleCloseDrawer}>Rang</Link></li>
                                <li><Link className="links" to={"/cca/rightangles"} onClick={handleCloseDrawer}>Right Angles</Link></li>
                                <li><Link className="links" to={"/cca/spicmacay"} onClick={handleCloseDrawer}>Spicmacay</Link></li>
                                <li><Link className="links" to={"/cca/tailsntales"} onClick={handleCloseDrawer}>Tails & Tales</Link></li>
                                <li><Link className="links" to={"/cca/toastmasters"} onClick={handleCloseDrawer}>The Orators Circle</Link></li>
                            </Dropdown>
                        </li>
                       <Link className="lp-option" to={"/representative/classreps"} onClick={handleCloseDrawer}>Class Representatives</Link>
                       <Link className="lp-option" to={"/sports_reps"} onClick={handleCloseDrawer}>Sports Representatives</Link>
                       <li className="lp-option">
                           <Dropdown title="Placement Support Teams">
                               <li><Link className="links" to={"/cca/controls"} onClick={handleCloseDrawer}>Placement Controls</Link></li>
                               <li><Link className="links" to={"/cca/systems"} onClick={handleCloseDrawer}>Placement Systems</Link></li>
                               <li><Link className="links" to={"/cca/troubleshooter"} onClick={handleCloseDrawer}>Placement Troubleshooter</Link></li>
                           </Dropdown>
                       </li>
                        {/* <li className="lp-option">Stex</li> */}
                    </ul>
                </section>
                <section className="lp-section">
                    <ul>
                        <li className="lp-option">
                            <Dropdown title="Course Box">
                                <li>
                                    <Link className="links" target="#" to={"https://drive.google.com/drive/folders/10KNcnsMqZ1_GYy-3ZzsRPKvs9GQ1zJ_4?usp=drive_link"} onClick={handleCloseDrawer}>
                                        PGP1 <FontAwesomeIcon className="icon" icon={faArrowUpRightFromSquare} />
                                    </Link>
                                </li>
                                <li>
                                    <Link className="links" target="#" to={"https://drive.google.com/drive/folders/0B3j_bQ3jjrjLdVE1NWFoMy1FOEk?resourcekey=0-EKoROGG2YgT4OxTGIb_8RA&usp=drive_link"} onClick={handleCloseDrawer}>
                                        PGP2 <FontAwesomeIcon className="icon" icon={faArrowUpRightFromSquare} />
                                    </Link>
                                </li>
                            </Dropdown>
                        </li>
                        <li>
                            <Link className="lp-option" target={"#"} to={"http://192.168.1.13/"} onClick={handleCloseDrawer}>
                                IIML Library <FontAwesomeIcon className="icon" icon={faArrowUpRightFromSquare} />
                            </Link>
                            <Link className="lp-option" target={"#"} to={"https://www.iiml.ac.in/"} onClick={handleCloseDrawer}>
                                IIML Website <FontAwesomeIcon className="icon" icon={faArrowUpRightFromSquare} />
                            </Link>
                        </li>
                    </ul>
                </section>
                <section className="lp-section footer-left">
                <p>Made with <FontAwesomeIcon icon={faHeart} /> by</p>
                    <a href="https://teamsynapse.app/">
                        <img src={'/etrigan/images/logo.png'} 
                            alt="logo-pic" 
                            className="logo-pic" />
                    </a>
                </section>

            </div>
        </motion.div>
    );
}
