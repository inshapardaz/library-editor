import PropTypes from 'prop-types';
import { useEffect, useState } from "react";

// Ui Library Improts
import { Image } from "@mantine/core";
//--------------------------------
const Img = ({ src, fallback = null, ...props }) => {
    const [imgError, setImgError] = useState(false);

    // A failed src (e.g. a missing cover) must not permanently block a later,
    // different src (e.g. a newly picked preview image) from being tried.
    useEffect(() => {
        setImgError(false);
    }, [src]);

    if (imgError || !src) {
        return fallback;
    }

    return <Image src={src} {...props}
        onError={() => setImgError(true)}
    />
}

Img.propTypes = {
    src: PropTypes.any,
    fallback: PropTypes.any
};

export default Img;