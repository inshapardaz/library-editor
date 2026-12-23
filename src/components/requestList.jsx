import PropTypes from 'prop-types';

// Ui Library imports
import { Avatar, List, Text } from '@mantine/core';

// Local imports
import { ProcessStatus } from "@/models";
import ProcessStatusIcon from '@/components/processStatusIcon';
// -------------------------------------------

export const getIconColor = (status) => {
    switch (status) {
        case ProcessStatus.Pending:
            return 'gray';
        case ProcessStatus.InProcess:
            return 'blue';
        case ProcessStatus.CreatingBook:
        case ProcessStatus.UploadingContents:
            return 'blue'
        case ProcessStatus.Completed:
            return 'green';
        case ProcessStatus.Failed:
            return 'red';
        default:
            return 'gray';
    }
}

const RequestList = ({ requests, itemTitleFunc, itemDescriptionFunc }) => {
    return (
        <List>
            {requests.map(request => (
                <List.Item mb="xs" h={42} key={request.id} icon={
                    <Avatar size={32}>
                        <ProcessStatusIcon status={request.status} style={{ color: getIconColor(request.status) }} />
                    </Avatar>}>
                    <Text truncate="end">{itemTitleFunc ? itemTitleFunc(request.data) : request.id}</Text>
                    {itemDescriptionFunc && <Text>{itemDescriptionFunc(request.data)}</Text>}
                </List.Item>))
            }
        </List >);
}

RequestList.propTypes = {
    itemTitleFunc: PropTypes.func,
    itemDescriptionFunc: PropTypes.func,
    requests: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.number,
            data: PropTypes.any,
        })),
};

export default RequestList;
