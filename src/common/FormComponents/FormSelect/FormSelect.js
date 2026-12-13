import './../FormComponent.scss';
import './FormSelect.scss';

export default function FormSelect(props) {
	const { label, name, value, options, onChange, required, disabled } = props;
	return (
		<div className="form-element-container">
			<div className="select-element form-element">
				{ label ? <label>{label} {required ? <span>*</span> : ""}</label> : <> </>}
				<div>
				<select className="basic"
					name={name ? name : 'selectInput'}
					value={value ? value : ''}
					onChange={(e) => onChange(name, e.target.value)}
                    required={required ? required : false}
					disabled={disabled ? true : false}
				>
					{options.map((option) => (
						<option className="option" key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
				</select>
				</div>
			</div>
		</div>
	);
}
