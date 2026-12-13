const API_URL =
  process.env.NODE_ENV === "development" ? "http://localhost:3002" : "/server";

const fetchMeDetails = async (userAuthData) => {
  if (!userAuthData?.data?.access_token) {
    return;
  }

  try {
    const response = await fetch(API_URL + `/api/user/me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        authorization: `T ${userAuthData.data.access_token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Authorization token expired or not valid", error);
    return error;
  }
};

const fetchCCAData = async (ccaId, userAuthData) => {
  if (!ccaId) {
    return;
  }

  try {
    const response = await fetch(
      API_URL + `/api/team/get_team_details/?teamid=${ccaId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `T ${userAuthData.data.access_token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error during the fetch:", error);
    return error;
  }
};

const fetchTeamMembers = async (ccaId, userAuthData) => {
  if (!ccaId) {
    return;
  }

  try {
    const response = await fetch(
      API_URL + `/api/team/get_team_members/?teamid=${ccaId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `T ${userAuthData.data.access_token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error during the fetch:", error);
    return error;
  }
};

const fetchRepresentativeData = async (type, userAuthData) => {
  if (!type) {
    return;
  }

  try {
    const response = await fetch(
      API_URL + `/api/team/get_representatives/?type=${type}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `T ${userAuthData.data.access_token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error during the fetch:", error);
    return error;
  }
};

const fetchSearchResults = async (id, userAuthData) => {
  if (!id || id.length === 0) {
    return;
  }

  console.log("In hereee");

  try {
    const response = await fetch(
      API_URL + `/api/search/get_search_results/?id=${id}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `T ${userAuthData.data.access_token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error during the fetch:", error);
    return error;
  }
};

const advancedSearch = async (searchQuery, userAuthData) => {
  if (!searchQuery) {
    return;
  }

  try {
    const response = await fetch(API_URL + "/api/search/advanced_search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: `T ${userAuthData.data.access_token}`,
      },
      body: JSON.stringify(searchQuery),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error during the fetch:", error);
    return error;
  }
};

const fetchUserProfile = async (userId, userAuthData) => {
  if (!userId) {
    console.error("No user ID provided");
    return;
  }

  try {
    const response = await fetch(
      API_URL + `/api/profile/profile?id=${userId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `T ${userAuthData.data.access_token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const profileData = await response.json();
    return profileData;
  } catch (error) {
    console.error("Error during the fetch:", error);
    return error;
  }
};

const fetchTopProfiles = async (userAuthData) => {
  if (!userAuthData) {
    console.error("No user data provided");
    return;
  }

  try {
    const response = await fetch(API_URL + `/api/profile/fetchTopProfiles`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        authorization: `T ${userAuthData.data.access_token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const profileData = await response.json();
    return profileData;
  } catch (error) {
    console.error("Error during the fetch:", error);
    return error;
  }
};

const fetchProfileData = async (userAuthData) => {
  try {
    const response = await fetch(API_URL + `/api/editprofile/profile_data`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        authorization: `T ${userAuthData.data.access_token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const profileData = await response.json();
    return profileData;
  } catch (error) {
    console.error("Error during the fetch:", error);
    return error;
  }
};

const fetchRelatedSummers = async (summers, userAuthData, profileId) => {
  try {
    const response = await fetch(
      API_URL + `/api/profile/related-people/?profileId=${profileId}&place=&summers=${summers}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `T ${userAuthData.data.access_token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const profileData = await response.json();
    return profileData;
  } catch (error) {
    console.error("Error during the fetch:", error);
    return error;
  }
};

const fetchRelatedPlace = async (city, userAuthData, profileId) => {
  try {
    const response = await fetch(
      API_URL + `/api/profile/related-people/?profileId=${profileId}&place=${city}&summers=`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `T ${userAuthData.data.access_token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const relatedPeopleData = await response.json();
    return relatedPeopleData;
  } catch (error) {
    console.error("Error during the fetch:", error);
    return error;
  }
};

const uploadProfilePic = async (file, userAuthData) => {
  try {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(API_URL + `/api/imageupload/upload_image`, {
      method: "POST",
      headers: {
        authorization: `T ${userAuthData.data.access_token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error during the upload:", error);
    return error;
  }
};

const uploadCCAProfilePic = async (file, userAuthData) => {
  try {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(API_URL + `/api/imageupload/upload_image_cca`, {
      method: "POST",
      headers: {
        authorization: `T ${userAuthData.data.access_token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error during the upload:", error);
    return error;
  }
};

const updateCCAData = async (ccaData, userAuthData) => {
  try {
    const response = await fetch(
      API_URL + `/api/editprofile/update_team`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `T ${userAuthData.data.access_token}`,
        },
        body: JSON.stringify(ccaData),
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error during the profile update:", error);
    return error;
  }
};

const updateProfileData = async (profileData, userAuthData) => {
  try {
    const response = await fetch(
      API_URL + `/api/editprofile/update_profile_data`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `T ${userAuthData.data.access_token}`,
        },
        body: JSON.stringify(profileData),
      }
    );

    if (!response.ok) {
      // Pass the server's message through (e.g. an invalid LinkedIn link)
      const body = await response.json().catch(() => null);
      if (body && typeof body.error === "string") return body;
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error during the profile update:", error);
    return error;
  }
};

const fetchBirthdays = async (days, userAuthData) => {
  try {
    const response = await fetch(
      API_URL + `/api/birthday/get_birthdays_days?days=${days}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `T ${userAuthData.data.access_token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const profileData = await response.json();
    return profileData;
  } catch (error) {
    console.error("Error during the fetch:", error);
    return error;
  }
};

const fetchBirthdaysNMonths = async (n, userAuthData) => {
  try {
    const response = await fetch(
      API_URL + `/api/birthday/get_birthdays_month?months=${n}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `T ${userAuthData.data.access_token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const profileData = await response.json();
    return profileData;
  } catch (error) {
    console.error("Error during the fetch:", error);
    return error;
  }
};

const checkImageExists = async (imageUrl) => {
  return fetch(imageUrl, {
    method: "GET",
    cache: "no-cache",
  })
    .then((response) => {
      if (!response.ok) {
        return false; // Not a successful response
      }
      return response.blob();
    })
    .then((blob) => {
      // Check if the blob is of an image MIME type
      const validImageTypes = ["image/jpeg", "image/png", "image/gif"];
      return validImageTypes.includes(blob.type);
    })
    .catch(() => false); // In case of network errors, etc.
};

// ---------- protected downloads ----------
// Institute documents are served only to logged-in users, so they are fetched with the
// auth header and handed to the browser as a blob download.
const downloadProtectedFile = async (fileName, userAuthData) => {
  try {
    const response = await fetch(API_URL + `/api/downloads/file/${encodeURIComponent(fileName)}`, {
      method: "GET",
      headers: { authorization: `T ${userAuthData.data.access_token}` },
    });
    if (!response.ok) {
      return { success: false, error: response.status === 404 ? "This file is not available right now" : response.status === 403 ? "Please log in again to download" : "Could not download the file" };
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Give the browser time to start the download before releasing the blob
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return { success: true };
  } catch (error) {
    console.error("Error during download:", error);
    return { success: false, error: "Could not reach the server, please try again" };
  }
};

// ---------- EAD forms ----------
// Unlike the helpers above, this returns the server's JSON for 4xx responses too,
// so the form can show the validation message (e.g. "Event name is required").
const eadRequest = async (path, userAuthData, method = "GET", body) => {
  try {
    const response = await fetch(API_URL + `/api/ead${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        authorization: `T ${userAuthData.data.access_token}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const result = await response.json().catch(() => null);
    if (!result) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return result;
  } catch (error) {
    console.error("Error during the EAD request:", error);
    return { success: false, data: null, error: "Could not reach the server, please try again" };
  }
};

const fetchEADPrefill = (userAuthData) => eadRequest("/prefill", userAuthData);
const fetchEADForms = (userAuthData) => eadRequest("/forms", userAuthData);
const fetchEADForm = (id, userAuthData) => eadRequest(`/forms/${id}`, userAuthData);
const createEADForm = (form, userAuthData) => eadRequest("/forms", userAuthData, "POST", form);
const updateEADForm = (id, form, userAuthData) => eadRequest(`/forms/${id}`, userAuthData, "PUT", form);
const submitEADForm = (id, userAuthData) => eadRequest(`/forms/${id}/submit`, userAuthData, "POST", {});
const fetchEADRole = (userAuthData) => eadRequest("/role", userAuthData);
const fetchEADInbox = (userAuthData) => eadRequest("/inbox", userAuthData);
const fetchEADReview = (id, userAuthData) => eadRequest(`/review/${id}`, userAuthData);
// decision: "approve" | "reject" | "receive" (receive may carry iom_no / iom_date in extra)
const decideEAD = (id, decision, comment, userAuthData, extra = {}) => eadRequest(`/review/${id}/${decision}`, userAuthData, "POST", { comment, ...extra });
const withdrawEADForm = (id, reason, userAuthData) => eadRequest(`/forms/${id}/withdraw`, userAuthData, "POST", { reason });
// SA Office record: { met: bool } and/or { iom_no, iom_date }
const saveEADSaRecord = (id, record, userAuthData) => eadRequest(`/review/${id}/sa-record`, userAuthData, "POST", record);
const deleteEADAttachment = (formId, attachmentId, userAuthData) => eadRequest(`/forms/${formId}/attachments/${attachmentId}`, userAuthData, "DELETE");

// Multipart upload (no JSON content type: the browser sets the boundary)
const uploadEADAttachment = async (formId, file, kind, userAuthData) => {
  try {
    const body = new FormData();
    body.append("kind", kind);
    body.append("file", file);
    const response = await fetch(API_URL + `/api/ead/forms/${formId}/attachments`, {
      method: "POST",
      headers: { authorization: `T ${userAuthData.data.access_token}` },
      body,
    });
    const result = await response.json().catch(() => null);
    return result || { success: false, error: response.status === 413 ? "The file is too large" : "Could not upload the file" };
  } catch (error) {
    console.error("Error uploading the EAD attachment:", error);
    return { success: false, error: "Could not reach the server, please try again" };
  }
};

const saveBlob = (blob, fileName) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};

const downloadEADAttachment = async (attachment, userAuthData) => {
  try {
    const response = await fetch(API_URL + `/api/ead/attachments/${attachment.id}`, {
      headers: { authorization: `T ${userAuthData.data.access_token}` },
    });
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      return { success: false, error: body?.error || "Could not download the file" };
    }
    saveBlob(await response.blob(), attachment.name);
    return { success: true };
  } catch (error) {
    console.error("Error downloading the EAD attachment:", error);
    return { success: false, error: "Could not reach the server, please try again" };
  }
};

// Filled-in Word file (institute template), downloaded as a file
const downloadEADDocx = async (id, userAuthData) => {
  try {
    const response = await fetch(API_URL + `/api/ead/forms/${id}/docx`, {
      headers: { authorization: `T ${userAuthData.data.access_token}` },
    });
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      return { success: false, error: body?.error || "Could not create the Word file" };
    }
    const disposition = response.headers.get("content-disposition") || "";
    const match = disposition.match(/filename\*=UTF-8''([^;]+)/);
    const fileName = match ? decodeURIComponent(match[1]) : `EAD-${id}.docx`;
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return { success: true };
  } catch (error) {
    console.error("Error downloading the EAD Word file:", error);
    return { success: false, error: "Could not reach the server, please try again" };
  }
};
const deleteEADForm = (id, userAuthData) => eadRequest(`/forms/${id}`, userAuthData, "DELETE");

export {
  downloadProtectedFile,
  fetchEADPrefill,
  fetchEADForms,
  fetchEADForm,
  createEADForm,
  updateEADForm,
  submitEADForm,
  fetchEADRole,
  fetchEADInbox,
  fetchEADReview,
  decideEAD,
  withdrawEADForm,
  saveEADSaRecord,
  uploadEADAttachment,
  deleteEADAttachment,
  downloadEADAttachment,
  downloadEADDocx,
  deleteEADForm,
  API_URL,
  fetchMeDetails,
  checkImageExists,
  fetchRepresentativeData,
  fetchTopProfiles,
  fetchBirthdaysNMonths,
  fetchBirthdays,
  fetchCCAData,
  fetchSearchResults,
  advancedSearch,
  fetchUserProfile,
  fetchProfileData,
  uploadProfilePic,
  uploadCCAProfilePic,
  updateProfileData,
  updateCCAData,
  fetchTeamMembers,
  fetchRelatedPlace,
  fetchRelatedSummers,
};
