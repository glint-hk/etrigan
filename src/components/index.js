import LeftPanel from "./LeftPanel/LeftPanel";
import { Routes, Route } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import "./index.scss";
import Home from "./Home/Home";
import ProfilePage from "./Profile/ProfilePage";
import EditProfile from "./EditProfile/EditProfile";
import CCAPage from "./CCAPage/CCAPage";
import Footer from "./Footer.js/Footer";
import RepresentativePage from "./RepresentativePage/RepresentativePage";
import SearchResults from "./SearchResults/SearchResults";
import EditCCA from "./EditCCA/EditCCA"
import SportsPage from "./SportsPage/SportsPage";
import EADList from "./EAD/EADList";
import EADForm from "./EAD/EADForm";
import EADPrint from "./EAD/EADPrint";
import EADInbox from "./EAD/EADInbox";
import EADReview from "./EAD/EADReview";

const pageTransition = {
    in: {
      opacity: 1,
      x: 0
    },
    out: {
      opacity: 0,
      x: "-10%"
    }
};

// const PageTransitionWrapper = ({ children }) => (
//     <motion.div
//       initial="out"
//       animate="in"
//       exit="out"
//       variants={pageTransition}
//       transition={{ type: "spring", stiffness: 100 }}
//     >
//       {children}
//     </motion.div>
// );

export default function Etrigan() {

    return (
        <> 
        <div id="etrigan">
            <div className="main">
                <div className="left-panel">
                    <AnimatePresence>
                        <LeftPanel />
                    </AnimatePresence>
                </div>
                <div className="middle">
                            {/* <Router> */}
                            <AnimatePresence>
                            <Routes>
                                <Route exact path={"/"} element={<Home />}/>
                                
                                {/* <Route path="/profile/:id" element={<PageTransitionWrapper><ProfilePage me={false} /></PageTransitionWrapper>}/>
                                <Route path="/me" element={<PageTransitionWrapper><ProfilePage me={true} /></PageTransitionWrapper>}/> */}
                                <Route path="/profile/:id" element={<ProfilePage me={false} />}/>
                                <Route path="/me" element={<ProfilePage me={true} />}/>

                                <Route path="/editprofile" element={<EditProfile />}/>
                                
                                <Route path="/cca/:ccaid" element={<CCAPage />}/>
                                
                                <Route path="/representative/:reptype" element={<RepresentativePage />}/>
                                <Route path="/sports_reps" element={<SportsPage />}/>
                                
                                <Route path="/searchresults" element={<SearchResults />}/>

                                <Route path="/editccaprofile" element={<EditCCA />}/>

                                <Route path="/ead" element={<EADList />}/>
                                <Route path="/ead/new/:type" element={<EADForm />}/>
                                <Route path="/ead/:id/edit" element={<EADForm />}/>
                                <Route path="/ead/:id/print" element={<EADPrint />}/>
                                <Route path="/ead/inbox" element={<EADInbox />}/>
                                <Route path="/ead/review/:id" element={<EADReview />}/>
                            </Routes>
                            {/* </Router> */}
                            </AnimatePresence>
                </div>
            </div>
        </div>
        <div className="footer-panel">
            <Footer />
        </div>
         </>
    );
}