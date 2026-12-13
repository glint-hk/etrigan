import { useEffect,useState, useCallback, useRef } from "react";

function validateIfKeysAreEmpty(data) {

    console.log(typeof(data));
    const curr = [];
    if(typeof(data) === 'object') {
        Object.keys(data).map (key => {
            curr.push(data[key]);
        })
    }else if( typeof(data) === 'array') {
        // 
    }else {
        console.error("type of data should be object or array ")
        return
    }

    console.log(curr);
    for(let i=0; i< curr.length; i++) {
        console.log(curr[i]);
        if(curr[i] !== "" && curr[i] !== null) {
            return true
        }
    }
    return false
}

function useStateCallback(initialState) {
    const [state, setState] = useState(initialState);
    const cbRef = useRef(null); // init mutable ref container for callbacks

    const setStateCallback = useCallback((state, cb) => {
        cbRef.current = cb; // store current, passed callback in ref
        setState(state);
    }, []); // keep object reference stable, exactly like `useState`

    useEffect(() => {
        // cb.current is `null` on initial render, 
        // so we only invoke callback on state *updates*
        if (cbRef.current) {
            cbRef.current(state);
            cbRef.current = null; // reset callback after execution
        }
    }, [state]);

    return [state, setStateCallback];
}


function useClickOutside(ref, onClickOutside) {
    useEffect(() => {
        /**
         * Invoke Function onClick outside of element
         */
        function handleClickOutside(event) {
            if (ref.current && !ref.current.contains(event.target)) {
                onClickOutside();
            }
        }
        // Bind
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            // dispose
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [ref, onClickOutside]);
}

function formatName(firstName, middleName, lastName){
    let name = [firstName];
    if(middleName) name = [...name, middleName];
    if(lastName) name = [...name, lastName];
    return name.join(' ')
} 

export { useClickOutside, useStateCallback, validateIfKeysAreEmpty, formatName };