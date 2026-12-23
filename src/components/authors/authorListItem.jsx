import PropTypes from 'prop-types';
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { ActionIcon, Divider, Group, Paper, Stack, Text, Tooltip, rem } from '@mantine/core';

// local imports
import { IconAuthor, IconBooks, IconWritings, IconPoetries, IconReaderText, IconEdit } from '@/components/icons';
import IconText from '@/components/iconText';
import If from '@/components/if';
import Img from '@/components/img';
import AuthorDeleteButton from './authorDeleteButton';
import classes from './authorListItem.module.css';
//-------------------------------------

// An author has no description, page/chapter counts or series info, so its row needs much less
// height than a book's - overriding the shared card/cover sizing inline, where it reliably wins.
const ITEM_HEIGHT = rem(120);
const COVER_WIDTH = rem(120);

const AuthorListItem = ({ libraryId, author }) => {
    const { t } = useTranslation();

    const icon = <IconAuthor width={32} style={{ color: 'var(--ink-soft)' }} />;
    const link = `/libraries/${libraryId}/authors/${author.id}`;
    const iconStyle = { color: 'var(--ink-soft)' };

    const metaSegments = [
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
    ].filter(Boolean);

    return (
        <Paper withBorder radius="md" className={classes.item} style={{ height: ITEM_HEIGHT }}>
            <Group gap="md" wrap="nowrap" align="stretch" className={classes.row}>
                <div className={classes.cover} style={{ width: COVER_WIDTH }}>
                    <Img src={author?.links?.image} alt="" loading="lazy" w="100%" h="100%" fit="cover"
                        className={classes.coverImage}
                        fallback={<div className={classes.coverFallback}>{icon}</div>} />
                </div>
                <Stack gap={6} py="md" style={{ flex: 1, minWidth: 0 }}>
                    <Text component={Link} to={link} truncate="end" fw={700} size="lg">{author.name}</Text>
                    <Stack gap={6} mt="auto">
                        <If condition={metaSegments.length > 0}>
                            <Group gap="sm" wrap="wrap">
                                {metaSegments.map((segment, index) => (
                                    <Fragment key={index}>
                                        {index > 0 && <Divider orientation="vertical" />}
                                        {segment}
                                    </Fragment>
                                ))}
                            </Group>
                        </If>
                    </Stack>
                </Stack>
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
            </Group>
        </Paper>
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
