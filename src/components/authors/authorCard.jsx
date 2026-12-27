import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui library import
import { ActionIcon, Group, Tooltip } from '@mantine/core';

// Local imports
import EntityCard from '@/components/entityCard';
import { IconBooks, IconWritings, IconAuthor, IconPoetries, IconEdit } from '@/components/icons';
import IconText from '@/components/iconText';
import If from '@/components/if';
import AuthorDeleteButton from './authorDeleteButton';
//---------------------------------------

// No fixed width by default: the fluid grid's own column tracks size the card, so it stretches
// to fill its cell evenly instead of leaving a gutter when the track is wider than a fixed size.
const AuthorCard = ({ libraryId, author, width }) => {
    const { t } = useTranslation();
    const iconStyle = { color: 'var(--ink-soft)' };
    const hasActions = Boolean(author.links?.update || author.links?.delete);

    return (
        <EntityCard
            to={`/libraries/${libraryId}/authors/${author.id}`}
            name={author.name}
            image={author.links?.image}
            icon={<IconAuthor width={44} />}
            width={width}
            meta={
                <Group gap="md" mt="xs" wrap="nowrap" justify="space-between">
                    <Group gap="md" wrap="nowrap">
                        {author.bookCount > 0 && (
                            <IconText link={`/libraries/${libraryId}/books?author=${author.id}`}
                                icon={<IconBooks height={14} style={iconStyle} />} text={author.bookCount} />
                        )}
                        {author.articleCount > 0 && (
                            <IconText link={`/libraries/${libraryId}/writings?author=${author.id}`}
                                icon={<IconWritings height={14} style={iconStyle} />} text={author.articleCount} />
                        )}
                        {author.poetryCount > 0 && (
                            <IconText link={`/libraries/${libraryId}/poetry?author=${author.id}`}
                                icon={<IconPoetries height={14} style={iconStyle} />} text={author.poetryCount} />
                        )}
                    </Group>
                    <If condition={hasActions}>
                        <ActionIcon.Group>
                            <If condition={author.links?.update}>
                                <Tooltip label={t('actions.edit')}>
                                    <ActionIcon component={Link} to={`/libraries/${libraryId}/authors/${author.id}/edit`}
                                        variant="subtle" size="sm">
                                        <IconEdit height={14} />
                                    </ActionIcon>
                                </Tooltip>
                            </If>
                            <If condition={author.links?.delete}>
                                <AuthorDeleteButton libraryId={libraryId} t={t} author={author} type="actionIcon" variant="subtle" size="sm" />
                            </If>
                        </ActionIcon.Group>
                    </If>
                </Group>
            } />
    );
};

AuthorCard.propTypes = {
    libraryId: PropTypes.string,
    width: PropTypes.number,
    author: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        bookCount: PropTypes.number,
        articleCount: PropTypes.number,
        poetryCount: PropTypes.number,
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string
        })
    })
};

export default AuthorCard;
