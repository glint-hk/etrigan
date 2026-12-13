import React from 'react';

const FormContext = React.createContext({
    basicFormData: {},
    educationFormData: {},
    workExFormData: {},
    profileFormData: {},
    instiFormdata: {},
    professorFormData: {},
    handleBasicFormChange: () => {},
    handleEducationFormChange: () => {},
    handleWorkExFormChange: () => {},
    handleProfileFormChange: () => {},
    handleInstiFormChange: () => {},
    handleBasicFormSubmit: () => {},
    handleEducationFormSubmit: () => {},
    handleWorkExFormSubmit: () => {},
    handleProfileFormSubmit: () => {},
    handleInstiFormSubmit: () => {},
    handleProfessorFormChange: () => {},
    handleProfessorFormSubmit: () => {},
});

export default FormContext;
