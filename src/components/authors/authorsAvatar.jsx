import PropTypes from 'prop-types';

// Ui Library Import
import { Avatar, Box, Group, Tooltip } from "@mantine/core";

// Local imports
import IconText from '@/components/iconText';
import { IconAuthor } from '@/components/icons';
//-------------------------------

const AuthorsAvatar = ({ libraryId, authors, size = "sm", showNames = false, responsive = false }) => {

    const icon = <IconAuthor style={{ color: 'var(--ink-soft)' }} />;

    const renderNamed = () => (
        <Group>
            {authors.map((author) => (
                <IconText key={author.id}
                    icon={<Avatar size={size} src={author?.links?.image}>{icon}</Avatar>}
                    text={author.name}
                    size={size}
                    link={`/libraries/${libraryId}/authors/${author.id}`}
                />
            ))}
        </Group>
    );

    const renderCombined = () => (
        <Avatar.Group>
            {authors.map((author) => (
                <Tooltip key={author.id} label={author.name} withArrow>
                    <Avatar size={size} src={author?.links?.image}>{icon}</Avatar>
                </Tooltip>
            ))
            }
        </Avatar.Group >
    );

    if (authors.length === 1) {
        const author = authors[0];
        return (<IconText key={author.id}
            icon={<Avatar size={size} src={author?.links?.image}>{icon}</Avatar>}
            text={author.name}
            size={size}
            link={`/libraries/${libraryId}/authors/${author.id}`}
        />);
    }

    if (showNames) {
        return renderNamed();
    }

    if (responsive) {
        return (<>
            <Box visibleFrom="sm">{renderNamed()}</Box>
            <Box hiddenFrom="sm">{renderCombined()}</Box>
        </>);
    }

    return renderCombined();
}


AuthorsAvatar.propTypes = {
    libraryId: PropTypes.string,
    authors: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        links: PropTypes.shape({
            image: PropTypes.string
        })
    })),
    size: PropTypes.string,
    showNames: PropTypes.bool,
    responsive: PropTypes.bool,
};

export default AuthorsAvatar;