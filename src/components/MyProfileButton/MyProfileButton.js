import { useRef, useState, useContext, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { formatName, useClickOutside } from "../utilities";
import AuthContext from "../../context/AuthContext";
import "./MyProfileButton.scss";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRightFromBracket, faUser } from '@fortawesome/free-solid-svg-icons';
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from 'framer-motion';
import { API_URL, checkImageExists } from "../../apis.js"

export default function MyProfileButton() {

    const userAuthData = useContext(AuthContext);
    const profileId = userAuthData.data.people_id;
    const name = formatName(userAuthData.data.first_name, userAuthData.data.middle_name, userAuthData.data.last_name);

    const [extended, toggleExtendedButton] = useState(false);
    const wrapperRef = useRef("manageProfile");
    useClickOutside(wrapperRef, () => {
        toggleExtendedButton(false);
    });

    // Handler for logout
    const navigate = useNavigate();
    const handleLogout = () => {
        userAuthData.logout();
        navigate("/");
    }

    // Check if image exists
    const defaultImagePath = API_URL + `/serve/images/default.jpg`
    const pcommImagePath = API_URL + `/serve/images/pcomm/${profileId}.jpg`
    const personalImagePath = API_URL + `/serve/images/personal/${profileId}.jpg`
    const ccaImagePath = API_URL + `/serve/images/cca/${profileId}.jpg`
    const defaultCCAImagePath = API_URL + `/serve/images/default_team.jpg`

    const [userButtonDetails, setUserButtonDetails] = useState({
        name: name,
        image: defaultImagePath
    })

    useEffect(() => {
        const updateImage = async () => {
            if (userAuthData.data.type === 'team') {
                const ccaExists = await checkImageExists(ccaImagePath);
                if (ccaExists) {
                    setUserButtonDetails((prev) => ({ ...prev, image: ccaImagePath }));
                } else {
                    setUserButtonDetails((prev) => ({ ...prev, image: defaultCCAImagePath }));
                }
            } else {
                const personalExists = await checkImageExists(personalImagePath);
                if (personalExists) {
                    setUserButtonDetails((prev) => ({ ...prev, image: personalImagePath }));
                } else {
                    const pcommExists = await checkImageExists(pcommImagePath);
                    if (pcommExists) {
                        setUserButtonDetails((prev) => ({ ...prev, image: pcommImagePath }));
                    }
                }
            }
        };
        updateImage()
     }, [personalImagePath, pcommImagePath, ccaImagePath, profileId]);

    return (
        <>
            <div id="myProfileButton" ref={wrapperRef} onClick={() => toggleExtendedButton(!extended)}>
                <div className="profile-button">
                    <div className="profile-button-inner">
                        <div className="profile-photo">
                        <img src={userButtonDetails.image} 
                            alt="profile-pic" 
                            className="profile-photo" />
                        </div>
                        <div className="profile-info">
                            <h1>{name}</h1>
                            {(userAuthData.data.type === 'professor' || userAuthData.data.type === 'team') && 
                                <p className="pgpid" style={{color: '#777777', textTransform: 'lowercase', fontSize: '.8rem'}}>{userAuthData.data.email}</p>}
                            {userAuthData.data.type === 'student' && <p className="pgpid">{profileId}</p>}
                        </div>
                    </div>
                    <div>
                    <AnimatePresence>
                        {
                            extended && <div id="extendedButton">
                                <div className="extended-container">
                                    <div className="profile-button-inner">
                                        <div className="profile-photo">
                                            <img src={userButtonDetails.image}
                                                alt="profile-pic" 
                                                className="profile-photo" />
                                        </div>
                                        <div className="profile-info">
                                            <h1>{name}</h1>
                                            {(userAuthData.data.type === 'professor' || userAuthData.data.type === 'team') && 
                                                <p className="pgpid" style={{color: '#777777', textTransform: 'lowercase', fontSize: '.8rem'}}>{userAuthData.data.email}</p>}
                                            {userAuthData.data.type === 'student' && <p className="pgpid">{profileId}</p>}
                                        </div>
                                    </div>
                                    <motion.div className="options-container"
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.2 }}>

                                        {userAuthData?.data?.type === 'team' ? <>
                                            <Link className="links" to={`/cca/${userAuthData?.data?.people_id}`}>View Page</Link> 
                                            <Link to={"/editccaprofile"}>Edit Details</Link>
                                        </>
                                        : <Link to={`/me`}><span><FontAwesomeIcon icon={faUser} /></span> My Profile</Link>}
                                        <a onClick={handleLogout}><span><FontAwesomeIcon icon={faArrowRightFromBracket} /></span> Logout</a>
                                    </motion.div>
                                </div>
                            </div>
                        }</AnimatePresence> 
                    </div>
                </div>

            </div>

        </>
    );
}
