import { useContext, useEffect, useState } from "react";
import "./EditCCA.scss";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleExclamation } from '@fortawesome/free-solid-svg-icons';
import FormInput from "../../common/FormComponents/FormInput/FormInput";
import FormTextArea from "../../common/FormComponents/FormTextArea/FormTextArea";
import { fetchCCAData, checkImageExists, updateCCAData, uploadCCAProfilePic, API_URL } from "../../apis";
import Button from "../../common/Input/Button/Button";
import AuthContext from "../../context/AuthContext";
import { Link } from "react-router-dom";
import { toast } from 'react-toastify';

export default function EditCCA() {

    const userAuthData = useContext(AuthContext);
    const [ccaData, setCCAData] = useState(null);
    const [formData, setFormData] = useState({
        id: '',
        name: '',
        description: '',
        profilePic: null
    });

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const getCCADetails = async () => {
        setIsLoading(true);
        const res = await fetchCCAData(userAuthData.data.people_id, userAuthData);
        if (res.success && res.data) {
            setCCAData(res.data);
            setFormData({
                id: res.data.teamid || '',
                name: res.data.teamname || '',
                description: res.data.teamdesc || '',
                profilePic: null
            });
        } else {
            setCCAData(null);
            setError('Failed to fetch data');
        }
        setIsLoading(false);
    };

    useEffect(() => {
        getCCADetails();
    }, []); 

    const onInputChange = (name, value) => {
        setFormData((prevFormData) => ({ ...prevFormData, [name]: value }));
    };

    const handleFileInputChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData((prevFormData) => ({ ...prevFormData, profilePic: file }));
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const onFormSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        
        if (formData.profilePic) {
            const uploadRes = await uploadCCAProfilePic(formData.profilePic, userAuthData);
            if (!uploadRes.success) {
                setError('Failed to upload profile picture');
                setIsLoading(false);
                return;
            }
        }

        const updateRes = await updateCCAData({
            teamid: formData.id,
            teamname: formData.name,
            teamdesc: formData.description
        }, userAuthData);

        if (updateRes.success) {
            toast.success('CCA data updated successfully');
            getCCADetails(); // Fetch details again to update the image
        } else {
            setError('Failed to update data');
        }
        setIsLoading(false);
    };

    const [imageExists, setImageExists] = useState(null);
    const imagePath = `${API_URL}/serve/images/cca/${userAuthData.data.people_id}.jpg`;
    const defaultImagePath = `${API_URL}/serve/images/default-team.jpg`;

    useEffect(() => {
        checkImageExists(imagePath)
            .then(exists => setImageExists(exists));
    }, [imagePath]);

    if (isLoading) {
        return <div className="loading-container card"><div className="box"></div></div>;
    }

    if (error) {
        return <div className="error-container card">
            <p className="icon"><FontAwesomeIcon icon={faCircleExclamation} /></p>
            <h1>Oops!</h1>
            <p className="text">
                Etrigan can't find what you're summoning!
            </p>
            <p className="error-message">{error}</p>
            <Link className="cta-btn" to="../../">Go back to home</Link>
        </div>;
    }

    return (
        <div className="middle-panel">
            <div className="card">
                <div className="edit-section">
                    <img
                        src={imagePreview || (imageExists ? imagePath : defaultImagePath)}
                        alt="profile-pic"
                        className="profile-pic"
                    />
                    <div className="heading">
                        Welcome, {ccaData ? <p>{ccaData.teamname}</p> : <p>CCA Name</p>}
                    </div>
                    <form className="edit-form" onSubmit={onFormSubmit}>
                        <div className="options">
                            <FormInput
                                label="Profile Picture (Please upload a .jpg image under 1MB):"
                                type="file"
                                name="profilePic"
                                accept=".jpg"
                                fileInputOnChange={handleFileInputChange}
                            />
                            <FormInput
                                label="Name"
                                name="name"
                                value={formData.name}
                                onChange={onInputChange}
                            />
                            <FormTextArea
                                label="Description"
                                name="description"
                                value={formData.description}
                                onChange={onInputChange}
                            />
                        </div>
                        <Button type="submit" label="Submit" />
                    </form>
                </div>
            </div>
        </div>
    );
}
