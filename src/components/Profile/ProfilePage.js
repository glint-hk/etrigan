import "./ProfilePage.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faEnvelope,
  faPen,
  faPhone,
} from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { useContext, useEffect, useState } from "react";
import { useParams } from "react-router";
import AuthContext from "../../context/AuthContext";
import ProfileItem from "./ProfileComponents/ProfileItem/ProfileItem";
import ProfileCarousel from "./ProfileComponents/ProfileCarousel/ProfileCarousel";
import {
  API_URL,
  fetchRelatedPlace,
  fetchRelatedSummers,
  fetchUserProfile,
} from "../../apis";
import { Link } from "react-router-dom";
import { checkImageExists } from "../../apis.js";

export default function ProfilePage({ me }) {
  const userAuthData = useContext(AuthContext);
  const [userProfileData, setUserProfileData] = useState(false);
  const [relatedSummersList, setRelatedSummersList] = useState([]);
  const [relatedPlaceList, setRelatedPlaceList] = useState([]);

  const [isLoading, setIsLoading] = useState(true); // State for loading
  const [error, setError] = useState(null); // State for error

  // Get user ID from URL params and check if it's the logged in as self
  const { id } = useParams();
  const profileId = me ? userAuthData?.data?.people_id : id;

    // Check if image exists
    const [imageExists, setImageExists] = useState(null);
    const [pcommImageExists, setPcommImageExists] = useState(null);
    const defaultImagePath = API_URL + `/serve/images/default.jpg`
    const personalImagePath = API_URL + `/serve/images/personal/${profileId}.jpg`
    const pcommImagePath = API_URL + `/serve/images/pcomm/${profileId}.jpg`
    
    useEffect(() => {
        checkImageExists(personalImagePath)
            .then(exists => setImageExists(exists));
        checkImageExists(pcommImagePath)
            .then(exists => setPcommImageExists(exists));
    }, [personalImagePath, pcommImagePath]);

  const getProfileDetails = async () => {
    setIsLoading(true); // Start loading
    setError(null); // Reset error state
    try {
      const res = await fetchUserProfile(profileId, userAuthData);
      if (res.success && res.data) {
        setUserProfileData(res.data);
      } else {
        setError("User not found!");
      }
    } catch (err) {
      setError(err.message || "An unexpected error occurred");
    }
    setIsLoading(false); // End loading
  };

  const getRelatedPlaceList = async () => {
    setIsLoading(true); // Start loading
    setError(null); // Reset error state
    try {
      const res = await fetchRelatedPlace(
        userProfileData.state.toLowerCase(),
        userAuthData,
        id
      );
      if (res.success && res.data.resultSameCityResponse) {
        const updatedList = res.data.resultSameCityResponse.map(
          ({ people_id, display_name }) => ({
            people_id,
            display_name,
          })
        );
        setRelatedPlaceList(updatedList);
      } else {
        setError("Error in fetching data!");
      }
    } catch (err) {
      setError(err.message || "An unexpected error occurred");
    }
    setIsLoading(false); // End loading
  };

  const getRelatedSummersList = async () => {
    setIsLoading(true); // Start loading
    setError(null); // Reset error state
    try {
      const res = await fetchRelatedSummers(
        userProfileData.summers_company.toLowerCase(),
        userAuthData,
        id
      );
      if (res.success && res.data.resultInternCompanyResponse) {
        const updatedList = res.data.resultInternCompanyResponse.map(
          ({ people_id, display_name }) => ({
            people_id,
            display_name,
          })
        );
        setRelatedSummersList(updatedList);
      } else {
        setError("Error in fetching data!");
      }
    } catch (err) {
      setError(err.message || "An unexpected error occurred");
    }
    setIsLoading(false); // End loading
  };

  // Fetch user profile data on page load
  useEffect(() => {
    getProfileDetails();
  }, [profileId]);

  useEffect(() => {
    if (userProfileData.type === "student") {
      getRelatedPlaceList();
      getRelatedSummersList();
    }
  }, [userProfileData]);

  // Render loading & error message
  if (isLoading) {
    return (
      <div className="loading-container card">
        <div className="box"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container card">
        <p className="icon">
          <FontAwesomeIcon icon={faCircleExclamation} />
        </p>
        <h1>Oops!</h1>
        <p className="text">Etrigan can't find what you're summoning!</p>
        <p className="error-message">{error}</p>
        <Link className="cta-btn" to="../../">
          Go back to home
        </Link>
      </div>
    );
  }
  return (
    // <RouterProvider router={router} />
    <>
      <div className="middle-panel mt-100">
        <div className="hero card">
          <img src={ imageExists ? personalImagePath : defaultImagePath } 
            alt="profile-pic"
            className="profile-pic"
          />
          {userProfileData.type === "professor" ? (
            <>
              <h1>{`Prof. ${userProfileData.display_name}`}</h1>
              <h2
                style={{
                  color: "#777777",
                  textTransform: "lowercase",
                  fontSize: "1rem",
                }}
              >
                {userProfileData.institute_email}
              </h2>
            </>
          ) : (
            <></>
          )}
          {userProfileData.type === "student" ? (
            <>
              <h1>{`${userProfileData.display_name}`}</h1>
              <h2>{userProfileData.peopleid}</h2>
            </>
          ) : (
            <></>
          )}
          <div className="team-details">
            {/* {userProfileData.type === 'professor' && userProfileData.department && userProfileData.department !== 'NA' &&
                            <h3>{userProfileData.department}</h3>
                        } */}
            {/* {userProfileData.rep_type ? (
              <h3>
                {userProfileData.rep_position ? `${userProfileData.rep_position}, ${userProfileData.rep_type}` : `${userProfileData.rep_type}`}
              </h3>
            ) : (
              <></>
            )} */}

{userProfileData.teamNames &&
            userProfileData.teamNames.length > 0 ? (
              <h3> 
                {userProfileData.teamNames
                  .filter(
                    (teamDetails) =>
                      !(
                        userAuthData.data.type === "professor" &&
                        teamDetails.teamid === "placemen"
                      )
                  )
                  .map((teamDetails, index, array) => (
                    <span key={teamDetails.teamid}>
                      {teamDetails.teamname}
                      {index < array.length - 1 && (
                        <span style={{ color: "#000000" }}> • </span>
                      )}
                    </span>
                  ))}
              </h3>
            ) : (
              <></>
            )}

            {userProfileData.representatives && userProfileData.representatives.length > 0 ? (
              userProfileData.representatives.map((rep, index) => (
                <h3 key={index}>
                  {rep.type === "CR" && rep.position ? "TEAM IGNICION" : 
                    rep.position ? `${rep.position}, ${rep.type}` : `${rep.type}`}
                </h3>
              ))
            ) : (
              <></>
            )}

          </div>

          {
            // Contact Links
          }
          <div className="contact-links">
            <a href={`mailto:${userProfileData.institute_email}`}>
              <FontAwesomeIcon icon={faEnvelope} />
            </a>
            {userProfileData.type === "professor" && userProfileData.mobile_number && (
              <>
                <a target="_blank" rel="noopener noreferrer" href={`tel:${userProfileData?.tel}`}>
                  <FontAwesomeIcon icon={faPhone} />
                </a>
                <a
                  target="_blank" rel="noopener noreferrer"
                  href={`https://wa.me/${userProfileData?.tel}`}
                >
                  <FontAwesomeIcon icon={faWhatsapp} />
                </a>
              </>
            )}
            {userProfileData.type === "student" &&
              userProfileData.mobile_number && (
                <>
                  <a target="_blank" rel="noopener noreferrer" href={`tel:${userProfileData?.tel}`}>
                    <FontAwesomeIcon icon={faPhone} />
                  </a>
                  <a
                    target="_blank" rel="noopener noreferrer"
                    href={`https://wa.me/${userProfileData?.tel}`}
                  >
                    <FontAwesomeIcon icon={faWhatsapp} />
                  </a>
                </>
              )}
          </div>

          {userProfileData.type === "professor" && (
            <ul>
              <li>
                <span>Contact No: </span> {userProfileData.mobile_number}
              </li>
            </ul>
          )}
          {userProfileData.type === "student" && (
            <ul>
              <li>
                <span>Room No: </span> {userProfileData.iiml_room}
              </li>
              <li>
                <span>Contact No: </span> {userProfileData.mobile_number}
              </li>
            </ul>
          )}

          {me ? (
            <Link className="edit-btn" to="/editprofile">
              <FontAwesomeIcon icon={faPen} />
              <span> Edit</span>
            </Link>
          ) : (
            <></>
          )}
        </div>

        {
          // More Details Section
        }
        {userProfileData.type === "professor" && (
          <div className="more-details card">
            <ProfileItem
              infoType="Designation"
              info={userProfileData.designation}
            />
            <ProfileItem
              infoType="Department"
              info={userProfileData.department}
            />
            {userProfileData.teaching && (
              <ProfileItem
                infoType="Teaching"
                info={userProfileData.teaching}
              />
            )}
            {userProfileData.linkedinurl && (
              <ProfileItem
                infoType="LinkedIN"
                info={userProfileData.linkedinurl}
                isLink={true}
              />
            )}
            <div>
              {userProfileData.about_me ? (
                <div className="about">
                  <p>About Me: </p>
                  <p>{userProfileData.about_me}</p>
                </div>
              ) : (
                <></>
              )}
            </div>
          </div>
        )}
        {userProfileData.type === "student" && (
          <div className="more-details card">
            {userProfileData.batch.slice(0, 5).toLowerCase() === "pgpsm" ? (
              <ProfileItem infoType="Campus" info="Noida" />
            ) : (
              <ProfileItem infoType="Campus" info="Lucknow" />
            )}
            <ProfileItem
              infoType="dob"
              info={
                new Date(userProfileData.actual_dob).toLocaleString('default', { month: 'long', day: 'numeric' }) 
              }
            />
            <ProfileItem
              infoType="summers"
              info={userProfileData.summers_company}
            />
            { userProfileData.summers_functional_area && 
              userProfileData.summers_functional_area !== '0' && (
                <ProfileItem
                  infoType="domain"
                  info={userProfileData.summers_functional_area}
                />
            )}
            <ProfileItem
              infoType="graduation"
              info={userProfileData.grad_institute}
            />
            <ProfileItem infoType="hometown" info={userProfileData.city} />
            {
              [userProfileData.specialization1, userProfileData.specialization2, userProfileData.specialization3]
                .filter(spec => !['N/A', 'NA', '', '0', 0].includes(spec))
                .length > 0 ? (
                  <ProfileItem
                    infoType="specializations"
                    info={
                      [userProfileData.specialization1, userProfileData.specialization2, userProfileData.specialization3]
                        .filter(spec => !['N/A', 'NA', '', '0', 0].includes(spec))
                        .join(', ')
                    }
                  />
                ) : null
            }
            <ProfileItem infoType="status" info={userProfileData.status_msg} />
            <ProfileItem infoType="stex" info={userProfileData.stex_univ} />
            {userProfileData.linkedinurl && (
              <ProfileItem
                infoType="LinkedIN"
                info={userProfileData.linkedinurl}
                isLink={true}
              />
            )}
            <div>
              {userProfileData.about_me ? (
                <div className="about">
                  <p>About Me: </p>
                  <p>{userProfileData.about_me}</p>
                </div>
              ) : (
                <></>
              )}
            </div>
            <div className="last-section">
              <img
                src={pcommImageExists ? pcommImagePath : defaultImagePath}
                alt="pcomm-pic"
                className="pcomm-pic"
              />
              {!['N/A', ''].includes(userProfileData.summers_company) && relatedSummersList && relatedSummersList.length > 0 ? <div className="carousal-section">
                <h3>From {userProfileData.summers_company}</h3>
                <ProfileCarousel profileList={relatedSummersList} hideDots />
              </div> : <></>}
              {!['N/A', ''].includes(userProfileData.state) && relatedPlaceList && relatedPlaceList.length > 0 ? <div className="carousal-section">
                <h3>From {userProfileData.state}</h3>
                <ProfileCarousel profileList={relatedPlaceList} hideDots />
              </div> : <></>}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
