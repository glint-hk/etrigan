import { useContext, useEffect, useState } from "react";
import "./SearchResults.scss";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleExclamation } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import SearchContext from "../../context/SearchContext";
import ProfileCard from "../Profile/ProfileComponents/ProfileCard/ProfileCard";
import { motion } from 'framer-motion';

export default function SearchResults() {

    const searchData = useContext(SearchContext);
    const [stuData, setStuData] = useState(searchData?.data);

    useEffect( () => {
        setStuData(searchData.data);
    },[searchData]);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 },
    };

    return (
        <div id="searchResults">
            <div className="card">

                <div className="heading">
                    Found {Object.keys(stuData).length} Results !
                </div>
                <div className="search-results-container">
                    <motion.div
                        className="search-results"
                        initial="hidden"
                        animate="visible"
                        variants={containerVariants}
                    >
                        {Object.keys(stuData).map( itemNo => {
                            const student = stuData[itemNo];
                            return <motion.div
                                key={student.studentid}
                                className="search-item"
                                variants={itemVariants}
                            >
                                <ProfileCard pgpid={student.studentid} name={`${student.firstname} ${student.middlename} ${student.lastname}`} />
                            </motion.div>
                        })}

                    </motion.div>
                </div>
            </div>
        </div>
    );

    return <div className="error-container card">
        <p className="icon"><FontAwesomeIcon icon={faCircleExclamation} /></p>
        <h1>Oops!</h1>
        <p className="text">
            Etrigan can't find what you're summoning!
        </p>
        {/* <p className="error-message">{error}</p> */}
        <Link className="cta-btn" to="../../">Go back to home</Link>
    </div>;
}
