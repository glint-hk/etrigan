
import { useEffect, useRef, useState } from "react";
import "./Dropdown.scss"
import { useClickOutside } from "../../components/utilities";
import { Link } from "react-router-dom";
import { motion } from 'framer-motion';

export default function Dropdown(props) {

    const { list, alwaysVisible, showSelectedValue } = props;

    let samplelist = [
        {
            key: "pgpid",
            name: "PGPID",
            callback: () => { },
        },
        {
            key: "name",
            name: "Name",
            callback: () => { },
        },
    ]

    const [value, setValue] = useState(list?.length ? list[0] : {});
    const [isListVisible, setIsListVisible] = useState(false);
    const wrapperRef = useRef("dropdown");
    useClickOutside(wrapperRef, () => {
        setIsListVisible(false);
    });
    const listItemClick = (idx) => {
        setValue(samplelist[idx]);
        setIsListVisible(false);
    }

    useEffect(() => {
        if (list?.length) {
            setIsListVisible(true);
        }
    }, [list])

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: -10 },
        visible: { opacity: 1, y: 0 },
    };

    return (
        // <RouterProvider router={router} />
        <>
            <div className="dropdown">
                <div className="dropdown-container">
                    {showSelectedValue && <div className="dropdown-value" onClick={() => setIsListVisible(!isListVisible)}>
                        <div key={value.name}>{value.name}</div>
                    </div>}
                    <motion.div
                        className={"dropdown-list " + (isListVisible && alwaysVisible ? " " : "display-none")}
                        initial="hidden"
                        animate={isListVisible && alwaysVisible ? "visible" : "hidden"}
                        variants={containerVariants}
                        ref={wrapperRef}
                    >
                        {list?.length > 0 ?
                            (list.map((item, idx) => (
                                <motion.div
                                    key={item.key}
                                    variants={itemVariants}
                                    onClick={() => listItemClick(idx)}
                                >
                                    <Link className="list-item" to={item?.link}>{item.name}</Link>
                                </motion.div>
                            ))) : (
                                <motion.div className="list-item" variants={itemVariants}>No Results Found</motion.div>
                            )
                        }
                    </motion.div>
                </div>
            </div>
        </>
    );
}

Dropdown.defaultProps = {
    alwaysVisible: false,
    showSelectedValue: true
}