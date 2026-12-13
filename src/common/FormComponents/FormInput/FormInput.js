import React from 'react';

import "./../FormComponent.scss";
import "./FormInput.scss";

export default function FormInput(props) {
    const {
        label,
        name,
        value,
        onChange,
        placeholder,
        type,
        required,
        pattern,
        maxLength,
        accept,
        fileInputOnChange,
        disabled
    } = props;

    return (
        <div className="form-element-container">
            <div className="input-element form-element">
                {label ? (
                    <label>
                        {label} {required ? <span>*</span> : ""}
                    </label>
                ) : (
                    <></>
                )}
                <div>
                    {type === 'file' ? ( // Check if it's a file input
                        <input
                            className="basic"
                            type="file"
                            name={name ? name : 'fileInput'}
                            accept={accept} 
                            onChange={fileInputOnChange} 
                            required={required ? required : false}
                        />
                    ) : (
                        <input
                            className="basic"
                            type={type ? type : 'text'}
                            name={name ? name : 'textInput'}
                            value={value ? value : ''}
                            onChange={(e) => onChange(name, e.target.value)}
                            placeholder={placeholder || 'Enter text here'}
                            required={required ? required : false}
                            pattern={pattern ? pattern : '.{1,}'}
                            maxLength={maxLength ? maxLength : 500}
                            disabled={disabled ? disabled : false}
                            onFocus={type === "number" ? (e) => e.target.addEventListener("wheel", function (e) { e.preventDefault() }, { passive: false }) : undefined}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
