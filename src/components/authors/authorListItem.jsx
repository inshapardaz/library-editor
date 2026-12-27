import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { ActionIcon, Tooltip } from '@mantine/core';

// local imports
import { IconAuthor, IconBooks, IconWritings, IconPoetries, IconReaderText, IconEdit } from '@/components/icons';
import IconText from '@/components/iconText';
import If from '@/components/if';
import EntityListItem, { renderMetaSegments } from '@/components/entityListItem';
import AuthorDeleteButton from './authorDeleteButton';
//-------------------------------------

const AuthorListItem = ({ libraryId, author }) => {
    const { t } = useTranslation();

    const icon = <IconAuthor width={32} style={{ color: 'var(--ink-soft)' }} />;
    const link = `/libraries/${libraryId}/authors/${author.id}`;
    const iconStyle = { color: 'var(--ink-soft)' };

    const meta = renderMetaSegments([
        author.bookCount > 0 && (
            <IconText key="books" size="sm" link={`/libraries/${libraryId}/books?author=${author.id}`}
                icon={<IconBooks height={16} style={iconStyle} />} text={t('author.bookCount', { count: author.bookCount })} />
        ),
        author.articleCount > 0 && (
            <IconText key="writings" size="sm" link={`/libraries/${libraryId}/writings?author=${author.id}`}
                icon={<IconWritings height={16} style={iconStyle} />} text={t('author.articleCount', { count: author.articleCount })} />
        ),
        author.poetryCount > 0 && (
            <IconText key="poetry" size="sm" link={`/libraries/${libraryId}/poetry?author=${author.id}`}
                icon={<IconPoetries height={16} style={iconStyle} />} text={t('author.poetryCount', { count: author.poetryCount })} />
        ),
    ]);

    return (
        <EntityListItem
            to={link}
            name={author.name}
            image={author?.links?.image}
            icon={icon}
            meta={meta}
            actions={
                <ActionIcon.Group visibleFrom="xs" ms="md" me="xl" style={{ alignSelf: 'center' }}>
                    <If condition={author.links?.update}>
                        <Tooltip label={t('actions.edit')}>
                            <ActionIcon component={Link} to={`/libraries/${libraryId}/authors/${author.id}/edit`}
                                variant="default" size="lg">
                                <IconEdit height={16} />
                            </ActionIcon>
                        </Tooltip>
                    </If>
                    <If condition={author.links?.delete}>
                        <AuthorDeleteButton libraryId={libraryId} t={t} author={author} type="actionIcon" variant="default" size="lg" />
                    </If>
                    <Tooltip label={t('actions.view')}>
                        <ActionIcon component={Link} to={link} variant="light" size="lg">
                            <IconReaderText height={16} />
                        </ActionIcon>
                    </Tooltip>
                </ActionIcon.Group>
            } />
    );
};

AuthorListItem.propTypes = {
    libraryId: PropTypes.string,
    author: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        authorType: PropTypes.string,
        bookCount: PropTypes.number,
        articleCount: PropTypes.number,
        poetryCount: PropTypes.number,
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string
        })
    })
}

export default AuthorListItem;
