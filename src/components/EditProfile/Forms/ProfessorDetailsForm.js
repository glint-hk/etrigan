import { useContext } from "react";
import Accordion from "../../../common/Accordion/Accordion";
import FormContext from "../../../context/FormContext";
import FormInput from "../../../common/FormComponents/FormInput/FormInput";
import FormSelect from "../../../common/FormComponents/FormSelect/FormSelect";
import FormTextArea from "../../../common/FormComponents/FormTextArea/FormTextArea";
import Button from "../../../common/Input/Button/Button";
import { departmentOptions } from "../../constants";

export default function BasicDetailsForm({ isExpanded = true }) {
  const {
    professorFormData,
    handleProfessorFormChange,
    handleProfessorFormSubmit,
  } = useContext(FormContext);

  const onInputChange = (name, value) => {
    handleProfessorFormChange(name, value);
  };

  const onFormSubmit = (e) => {
    e.preventDefault();
    handleProfessorFormSubmit();
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      handleProfessorFormChange("profilePic", file);
    }
  };

  const genderOptions = [
    { value: "0", label: "Select" },
    { value: "Male", label: "Male" },
    { value: "Female", label: "Female" },
    { value: "Other", label: "Other" },
  ];

  return (
    <form className="basic-details pd-25 card" onSubmit={onFormSubmit}>
      <Accordion title="Profile Details" isExpanded={isExpanded}>
        <FormInput
          label="Profile Picture (Please upload a .jpg image under 500KB):"
          type="file"
          name="profilePic"
          accept=".jpg"
          fileInputOnChange={handleFileInputChange}
        />
        <div className="column-container">
          <div className="column">
            <FormInput
              label="First Name:"
              type="text"
              name="firstName"
              value={professorFormData.firstName}
              onChange={onInputChange}
              placeholder="First Name"
              required={true}
            />
            <FormInput
              label="Middle Name:"
              type="text"
              name="middleName"
              value={professorFormData.middleName}
              onChange={onInputChange}
              placeholder="Middle Name"
            />
            <FormInput
              label="Last Name:"
              type="text"
              name="lastName"
              value={professorFormData.lastName}
              onChange={onInputChange}
              placeholder="Last Name"
              // required={true}
            />
            <FormSelect
              label="Gender:"
              name="gender"
              value={professorFormData.gender}
              onChange={onInputChange}
              options={genderOptions}
              required={true}
            />
            <FormInput
              label="Mobile No:"
              type="tel"
              name="mobileNo"
              value={professorFormData.mobileNo}
              onChange={onInputChange}
              placeholder="e.g. 8299258697"
              pattern="\d{10}"
            />
          </div>
          <div className="column">
            <FormInput
              label="Designation:"
              type="text"
              name="designation"
              value={professorFormData.designation}
              onChange={onInputChange}
              placeholder="e.g. Professor"
            />
            <FormSelect
              label="Department:"
              name="department"
              value={professorFormData.department}
              onChange={onInputChange}
              options={departmentOptions}
              required={true}
            />
            <FormInput
              label="Teaching:"
              type="text"
              name="teaching"
              value={professorFormData.teaching}
              onChange={onInputChange}
              placeholder="e.g. Business Analytics, QAM"
            />
            <FormInput
              label="LinkedIN URL:"
              type="url"
              name="linkedinURL"
              value={professorFormData.linkedinURL}
              onChange={onInputChange}
              placeholder="https://www.linkedin.com/in/username"
            />
            <FormInput
              label="Personal E-mail Id:"
              type="email"
              name="personalEmail"
              value={professorFormData.personalEmail}
              onChange={onInputChange}
              placeholder="e.g. abcxyz@gmail.com"
            />
          </div>
        </div>
        <FormTextArea
          label="About Me: (Max: 500)"
          name="aboutMe"
          value={professorFormData.aboutMe}
          onChange={onInputChange}
          placeholder="About Me"
          maxLength={500}
        />
        <Button label="Submit" type="submit" />
      </Accordion>
    </form>
  );
}
