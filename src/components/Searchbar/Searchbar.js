import SearchModal from "../SearchModal/SearchModal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faFilter } from "@fortawesome/free-solid-svg-icons";
import { useContext, useEffect, useState } from "react";
import "./Searchbar.scss";
import { advancedSearch, fetchSearchResults } from "../../apis";
import AuthContext from "../../context/AuthContext";
import Dropdown from "../../common/Dropdown/Dropdown";
import { searchQueryInit } from "../constants";
import SearchContext from "../../context/SearchContext";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { logEvent } from "../../ga";

export default function Searchbar(props) {

    const {isIconVisible} = props;
    const [modal, toggleModal] = useState(false);
    const [searchString, setSearchString] = useState('')
    const userAuthData = useContext(AuthContext);
    const searchData = useContext(SearchContext);
    const navigate = useNavigate();
    const [dropdownData, setDropdownData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if(searchString.length > 2) {
                changeHandler(searchString);
            }
        }, 500)

        return () => clearTimeout(delayDebounceFn)
    }, [searchString])

    const changeHandler = async (str) => {
        if (str.length > 2) {
            setIsLoading(true);
            logEvent('Search', 'Typing', `Searching for: ${str}`);
            const res = await fetchSearchResults(str, userAuthData);
            if (res.success && res.data) {
                let ddData = (res.data).map((people, idx) => {
                    return {
                        key: people.people_id,
                        name: people.display_name,
                        link: "/profile/" + people.people_id
                    }
                })
                setDropdownData(ddData);
            }
        }
        setIsLoading(false);
    }

    const closeModal = () => {
        toggleModal(false);
    }

    const getSearchResults = async (filterParams) => {
        console.log(filterParams)
        const res = await advancedSearch({data : {...searchQueryInit, name : filterParams.name, roll : filterParams.roll} }, userAuthData);
        if(res.success && res.data) {
                searchData.setSearchData(res.data, () => {navigate('searchresults')})
            }
    }
    const checkOnKeyDown = async (e) => {
        let name = '', roll = '';

        if(searchString.slice(0,3).toLowerCase() === 'pgp') {
            roll = searchString;
        } else {
            name = searchString;
        }
        if(e.key === "Enter" ) {
            await getSearchResults({name : name, roll : roll});
            logEvent('Search', 'Enter Key', `Search executed for: ${searchString}`);
        }
    }
    return (
        
        <>
            <motion.div 
                id="searchBar"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
            >
                <div className="search">
                    <div className="search-input">
                        <motion.input 
                            placeholder="PGPID, Name or Summers" 
                            onChange={(e) => setSearchString(e.target.value)} 
                            onKeyDown={checkOnKeyDown}
                            whileHover={{ scale: 1.02 }}   
                        /> 
                        {isIconVisible && <motion.span className="search-icon" whileHover={{ scale: 1.1 }}><FontAwesomeIcon icon={faMagnifyingGlass} /></motion.span>}
                        <motion.div
                            className="search-icon filter-icon"
                            whileHover={{ scale: 1.1 }}
                            onClick={() => toggleModal(true)}
                        >
                            <FontAwesomeIcon icon={faFilter} onClick={() => toggleModal(true)}/>   
                        </motion.div>
                    </div>
                    {/* {<span className="advanced-search" onClick={() => toggleModal(true)}>Advanced Search</span>} */}
                </div>
                    <Dropdown list={isLoading ? [{key: "Loading", name: "Loading ..."}] : dropdownData} alwaysVisible={true} showSelectedValue={false}/>
            </motion.div>
            <AnimatePresence>
                {modal && <SearchModal closeModal={closeModal} />}
            </AnimatePresence>
        </>

    );
}

Searchbar.defaultProps = {
    isIconVisible: true,
}