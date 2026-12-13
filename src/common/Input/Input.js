import "./Input.scss"

export default function Input(props) {

    const { label, placeholder, type, changeHandler, prevValue, option, required=false } = props;

    // const [value, setValue] = useState(prevValue || '');

    const valueOnchange = (e) => {
        changeHandler && changeHandler(e.target?.value || '', option );
    }
    return (
        // <RouterProvider router={router} />
        <>
            <div className="input-container">
                <div className="input">
                    <label>{label}</label>
                    <div>
                        <input type={type ? type : "text"} placeholder={placeholder || "Enter text here"} value={prevValue} onChange={(e) => {
                            valueOnchange(e);
                        }} required={required} />
                    </div>
                </div>
            </div>

        </>
    );
}
