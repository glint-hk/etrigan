import { useContext, useRef, useState, useEffect } from "react";
import { ReactComponent as Logo } from './../../assets/etrigan3.svg';
import { ReactComponent as Hamburger } from './../../assets/hamburger.svg';
import { ReactComponent as SearchIcon } from './../../assets/search.svg';
import { ReactComponent as Close } from './../../assets/cross.svg';
import LeftPanel from "../LeftPanel/LeftPanel";
import Searchbar from "../Searchbar/Searchbar";
import MyProfileButton from "../MyProfileButton/MyProfileButton";
import "./Navbar.scss"
import SearchModal from "../SearchModal/SearchModal";
import AuthContext from "../../context/AuthContext";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

export default function Navbar() {

  const [isNavbarVisible, setNavbar] = useState(false);
  const [searchModalVisible, setSearchModal] = useState(false);
  const [searchBarMobile, setSearchBarMobile] = useState(false);
  let userAuthData = useContext(AuthContext);

  const isLoggedIn = userAuthData?.success ;

  const ref = useRef(null);
  const searchBarRef = useRef(null);

  const closeLeftPanel = () => {
    setNavbar(false);
  }

  const toggleSearchModal = () => {
    setSearchModal(!searchModalVisible);
  }

  const toggleSearchBarMobile = () => {
    setSearchBarMobile(!searchBarMobile)
  }

  const handleClickOutside = (event) => {
    if (searchBarRef.current && !searchBarRef.current.contains(event.target)) {
      setSearchBarMobile(false);
    }
  };

  useEffect(() => {
    if (searchBarMobile) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [searchBarMobile]);

  // useEffect(() => {
  //   if (ref.current) {
  //     setHeight(ref.current.offsetHeight);
  //     setWidth(ref.current.offsetWidth);
  //   }
  // }, [ref]);

  return (
    // <RouterProvider router={router} />
    <>
      <div id="navbar">

        <div className="main desktop">
          <div className="left-panel">
            <div className="logo" ref={ref}>
              <Link to="/"><Logo width={150} height={45} color="white" /></Link>
            </div>
          </div>
          <div className="middle-panel flex">
            {isLoggedIn && <Searchbar />}
          </div>

          <div className="right-panel flex">
            {isLoggedIn && <MyProfileButton />}
          </div>
        </div>

        <div className="main mobile-container">
          <div className="mobile">
            <div className="left-panel">
              <div className="logo"  >
                {isLoggedIn && <Hamburger type="button" onClick={() => setNavbar(!isNavbarVisible)} width={35} />}
              </div>
            </div>
            <div className="middle-panel flex">
              <div className="logo">
                <strong>
                  <Link to="/">Etrigan</Link>
                </strong>
              </div>
            </div>

            <div className="right-panel flex">
              <div className="logo">
                {isLoggedIn && !searchBarMobile && <SearchIcon style={{'cursor':'pointer'}} width={35} onClick={toggleSearchBarMobile} />}
                {isLoggedIn && searchBarMobile && <Close style={{'cursor':'pointer'}} width={35} onClick={toggleSearchBarMobile}/>}
                {searchModalVisible && <SearchModal closeModal={toggleSearchModal} />}
              </div>
            </div>
          </div>
          <AnimatePresence>
            {searchBarMobile && (
                <motion.div
                    key="searchbar"
                    initial={{ opacity: 0, scale: 0.95, height: 0 }}
                    animate={{ opacity: 1, scale: 1, height: 'auto' }}
                    exit={{ opacity: 0, scale: 0.95, height: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    ref={searchBarRef}
                >
                    <Searchbar isIconVisible={true} />
                </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
            {isNavbarVisible && (
                <motion.div
                    key="navbar-left-panel"
                    initial={{ opacity: 0, x: -100 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{
                        type: "spring",
                        stiffness: 200,
                        damping: 25,
                        duration: 0.2
                    }}
                    className="navbar-left-panel left-panel"
                >
                    <LeftPanel closeDrawer={closeLeftPanel} addClass="active" />
                </motion.div>
            )}
      </AnimatePresence>
    </>
  );
}
