import { useEffect, useState, useContext } from "react";
import Navbar from "./components/Navbar/Navbar";
import LoginPage from "./components/Login/Login";
import Etrigan from "./components";
import { fetchMeDetails, API_URL } from "./apis";
import './App.scss'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthContext from "./context/AuthContext";
import SearchContext from "./context/SearchContext";
import { useStateCallback } from "./components/utilities";
import { initGA, logPageView, logDailyActiveUser } from './ga';
import history from './history';

const hasStoredSession = () => {
  try {
    return !!JSON.parse(localStorage.getItem('userAuthData'))?.data?.access_token;
  } catch (e) {
    return false;
  }
};

// Shown only while a saved session is being verified, so logged-in users
// don't see the login page flash on every reload.
function AuthSplash() {
  return (
    <div className="auth-splash" role="status" aria-label="Loading Etrigan">
      <div className="auth-splash-inner">
        <div className="auth-splash-logo">Etrigan</div>
        <div className="auth-splash-bar"><span /></div>
      </div>
    </div>
  );
}

export default function App() {

  const [userAuthData, setUserAuthData] = useState({});
  // Without a saved session there is nothing to verify: show the login page straight away
  const [authChecked, setAuthChecked] = useState(() => !hasStoredSession());
  const isLoggedIn = !!(userAuthData?.success && userAuthData?.data);
  const [searchData, setSearchData] = useStateCallback({});
  const [recentVisits, setRecentVisits] = useState([]);
  const [rerender, setRerender] = useState(1);

  const logoutUser = () => {
    // Read the token before clearing storage: the server needs it to end this session
    let token = null;
    try {
      token = JSON.parse(localStorage.getItem('userAuthData'))?.data?.access_token || null;
    } catch (e) {
      token = null;
    }
    localStorage.clear();
    setUserAuthData(null);
    // Ends the session on the server (so a copied token stops working) and clears the photo cookie
    fetch(API_URL + "/api/user/logout", {
      method: "POST",
      credentials: "include",
      headers: token ? { authorization: `T ${token}` } : {},
    }).catch(() => {});
  }

  const forceRerender = () => {
    setRerender((x) => x+1)
  }

  useEffect(() => {
    if (userAuthData?.success && userAuthData?.data) {
      localStorage.setItem('userAuthData', JSON.stringify(userAuthData));
    }
  }, [userAuthData]);

  useEffect(() => {

    async function verifyUserAuthToken () {
      let items = null;
      try {
        items = JSON.parse(localStorage.getItem('userAuthData'));
      } catch (e) {
        items = null;
      }

      let res = await fetchMeDetails(items);
      if (res?.success && res.data && res.error === null) {
        setUserAuthData({
          ...items, logout: logoutUser
        });
      } else {
        setUserAuthData(null);
      }
      setAuthChecked(true);
    }

    verifyUserAuthToken();
  }, [])

  // GA logs
  const { user } = useContext(AuthContext);
  useEffect(() => {
    initGA();
    logDailyActiveUser(user?.id); // Track DAU
    logPageView(user?.id);
    const unlisten = history.listen(() => {
      logPageView(user?.id);
    });
    return () => {
      unlisten();
    };
  }, [user]);

  return (
    // <RouterProvider router={router} />
    <>
      <BrowserRouter basename='etrigan'>
        <AuthContext.Provider value={{ ...userAuthData, logout: logoutUser, forceRerender: forceRerender }}>
          <SearchContext.Provider value={{ data: { ...searchData }, recentVisits: recentVisits, setSearchData: setSearchData, setRecentVisits: setRecentVisits }}>
            {isLoggedIn ? <Navbar key={rerender} /> : <></>}
            <Routes>
              <Route path="/*" element={<>
                {!authChecked ? <AuthSplash /> : isLoggedIn ? <Etrigan /> : <LoginPage setUserAuthData={setUserAuthData} />}</>} />
            </Routes>
          </SearchContext.Provider>
        </AuthContext.Provider>
      </BrowserRouter>
    </>
  );
}
