import PropTypes from 'prop-types';

// Ui Library Imports
import { Center, rem, SegmentedControl } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";

// Local imports
import { IconLayoutList, IconLayoutGrid } from '@/components/icons'
import classes from './layoutToggle.module.css';

//-----------------------------------
const LayoutToggle = ({ value, onChange }) => {
    const isNarrow = useMediaQuery('(max-width: 48em)');
    const layouts = [{
        value: 'list',
        label: (
            <Center>
                <IconLayoutList style={{ width: rem(14), height: rem(14) }} />
            </Center>
        ),
    },
    {
        value: 'card',
        label: (
            <Center>
                <IconLayoutGrid style={{ width: rem(14), height: rem(14) }} />
            </Center>
        ),
    }]

    return <SegmentedControl size={isNarrow ? 'xs' : 'md'} className={classes.viewToggle} onChange={onChange} value={value} data={layouts} />
}

LayoutToggle.propTypes = {
    value: PropTypes.string,
    onChange: PropTypes.func
}

export default LayoutToggle;
