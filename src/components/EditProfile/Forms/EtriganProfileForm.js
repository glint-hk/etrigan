import { useContext } from 'react';
import Accordion from "../../../common/Accordion/Accordion";
import FormContext from "../../../context/FormContext";
import FormInput from '../../../common/FormComponents/FormInput/FormInput';
import FormTextArea from '../../../common/FormComponents/FormTextArea/FormTextArea';
import Button from '../../../common/Input/Button/Button';

export default function EtriganProfileForm({ isExpanded = false, setImagePreview, disableImageUpload = false }) {

    const { profileFormData, handleProfileFormChange, handleProfileFormSubmit } = useContext(FormContext);
    
    const onInputChange = (name, value) => {
        handleProfileFormChange(name, value);
    };

    const handleFileInputChange = (e) => {
        const file = e.target.files[0];
        if(file){
            setImagePreview(file)
            handleProfileFormChange('profilePic', file)
        }
    };

    const onFormSubmit = (e) => {
        e.preventDefault();
        handleProfileFormSubmit();
    };

    return (
        <form className="profile-details pd-25 card" onSubmit={onFormSubmit}>
			<Accordion title="Profile Details" isExpanded={isExpanded}>
                {!disableImageUpload && (
                    <FormInput
                        label="Profile Picture (Please upload a .jpg image under 1MB):"
                        type="file"
                        name="profilePic"
                        accept=".jpg"
                        fileInputOnChange={handleFileInputChange}
                    />
                )}
                <div className="column-container">
                    <div className="column">
                        <FormInput
                            label="Nickname (Max: 15):"
                            type="text"
                            name="nickName"
                            value={profileFormData.nickName}
                            onChange={onInputChange}
                            placeholder="Nick Name"
                            maxLength={15}
                        />
                        <FormInput
                            label="Status (Max: 250):"
                            type="text"
                            name="statusMessage"
                            value={profileFormData.statusMessage}
                            onChange={onInputChange}
                            placeholder="My Status Message"
                            maxLength={250}
                        />
                    </div>
                    <div className="column">
                        <FormInput
                            label="LinkedIN URL:"
                            type="url"
                            name="linkedinURL"
                            value={profileFormData.linkedinURL}
                            onChange={onInputChange}
                            placeholder="https://www.linkedin.com/in/username"
                        />
                        <FormInput
                            label="Personal Page URL (Max: 250):"
                            type="url"
                            name="personalPage"
                            value={profileFormData.personalPage}
                            onChange={onInputChange}
                            placeholder="Personal Page URL"
                            maxLength={250}
                        />
                    </div>
                </div>
                <FormTextArea
                    label="About Me: (Max: 500)"
                    name="aboutMe"
                    value={profileFormData.aboutMe}
                    onChange={onInputChange}
                    placeholder="About Me"
                    maxLength={500}
                /> 
                <Button label="Submit" type="submit" />
            </Accordion>
        </form>
    );
}