import PropTypes from 'prop-types';
import { useTranslation } from "react-i18next";
import { Link } from 'react-router-dom';

// UI Library Imports
import { Stack, Card, Divider, Progress, Group, Text, Tooltip } from "@mantine/core";

// Local Imports
import {
    Icon,
    IconPublisher,
    IconLanguage,
    IconWorld,
    IconCopyright,
    IconCalendar,
} from '@/components/icons';
import IconNames from '@/components/iconNames';

import IconText from '@/components/iconText';
import If from '@/components/if';
import { getBookStatusText, BookStatusIcon } from './bookStatusIcon';
import { getStatusColor } from '@/models/editingStatus';
import EditingStatusIcon from '@/components/editingStatusIcon';
import classes from './bookInfo.module.css';

//------------------------------------------------------

const BookInfo = ({ libraryId, book }) => {
    const { t } = useTranslation();

    if (!book) {
        return null;
    }

    return (<Stack>
        <Card withBorder padding={0}>
            <Card.Section className={classes.header}>
                <Group justify="space-between" wrap="nowrap">
                    <Text fw={700}>{t('book.details')}</Text>
                    <Icon name={IconNames.Book} height={24} />
                </Group>
            </Card.Section>
            <Stack p="md">
                <If condition={book.description}>
                    <Text c="dimmed" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'break-word' }}>{book.description}</Text>
                    <Divider />
                </If>

                <IconText size="sm" icon={<BookStatusIcon status={book.status} height={24} style={{ color: 'var(--ink-soft)' }} />} text={getBookStatusText({ status: book.status, t })} />

                <If condition={book.yearPublished != null}>
                    <IconText size="sm" icon={<IconCalendar height={24} style={{ color: 'var(--ink-soft)' }} />} text={book.yearPublished} />
                </If>
                <If condition={book.publisher != null}>
                    <IconText size="sm" icon={<IconPublisher height={24} style={{ color: 'var(--ink-soft)' }} />} text={book.publisher} />
                </If>
                <If condition={book.language != null}>
                    <IconText size="sm" icon={<IconLanguage height={24} style={{ color: 'var(--ink-soft)' }} />} text={t(`languages.${book.language}`)} />
                </If>
                <If condition={book.isPublic != null}>
                    <IconText size="sm" icon={<IconWorld height={24} style={{ color: 'var(--ink-soft)' }} />} text={t("book.isPublic")} />
                </If>
                <If condition={book.copyrights != null}>
                    <IconText size="sm" icon={<IconCopyright height={24} style={{ color: 'var(--ink-soft)' }} />} text={t(`copyrights.${book.copyrights}`)} />
                </If>
            </Stack>
        </Card>

        <If condition={book && book.pageStatus && book.pageStatus.length > 0}>
            <Card withBorder padding={0}>
                <Card.Section className={classes.progressHeader}>
                    <Text fw={700} c="var(--nw-accent-ink)">{t('book.pagesStatus')}</Text>
                </Card.Section>
                <Stack p="md">
                    <Stack gap="sm">
                        {book.pageStatus?.map(s =>
                        (<Group key={s.status} component={Link} to={`/libraries/${libraryId}/books/${book.id}/?section=pages&status=${s.status}`}>
                            <EditingStatusIcon editingStatus={s.status} t={t} style={{ color: 'var(--ink-soft)' }} />
                            <Tooltip label={`${t(`editingStatus.${s.status}`)} : ${s.count}`}>
                                <Progress size="lg" value={s.percentage} color={getStatusColor(s.status)} style={{ flex: 1 }} />
                            </Tooltip>
                        </Group>
                        )
                        )}
                    </Stack>
                </Stack>
            </Card>
        </If>
    </Stack>);
};

BookInfo.propTypes = {
    libraryId: PropTypes.string,
    book: PropTypes.shape({
        id: PropTypes.number,
        description: PropTypes.string,
        publisher: PropTypes.string,
        yearPublished: PropTypes.number,
        language: PropTypes.string,
        isPublic: PropTypes.bool,
        copyrights: PropTypes.string,
        status: PropTypes.string,
        pageStatus: PropTypes.arrayOf(PropTypes.shape({
            status: PropTypes.string,
            count: PropTypes.number,
            percentage: PropTypes.number,

        }))
    })
};

export default BookInfo;
