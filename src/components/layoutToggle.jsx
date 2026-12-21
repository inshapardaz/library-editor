import PropTypes from 'prop-types';

// Ui Library Imports
import { Center, rem, SegmentedControl } from "@mantine/core";

// Local imports
import { IconLayoutList, IconLayoutGrid } from '@/components/icons'
import classes from './layoutToggle.module.css';

//-----------------------------------
const LayoutToggle = ({ value, onChange }) => {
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

    return <SegmentedControl size="md" className={classes.viewToggle} onChange={onChange} value={value} data={layouts} />
}

LayoutToggle.propTypes = {
    value: PropTypes.string,
    onChange: PropTypes.func
}

export default LayoutToggle;
