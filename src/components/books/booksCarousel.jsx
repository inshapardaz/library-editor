
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

// Ui Library imports
import { Anchor, Button, Center, Divider, Group, Loader, LoadingOverlay, Stack, Text, Title } from "@mantine/core";
import { Carousel } from '@mantine/carousel';

// Local imports
import { useGetBooksQuery } from '@/store/slices/books.api';
import { SortDirection } from "@/models";
import { IconRefreshAlert } from '@/components/icons';
import BookCard from './bookCard';
//------------------------------
const BooksCarousel = ({ libraryId, status }) => {
    const { t } = useTranslation();
    const {
        refetch,
        data: books,
        error,
        isFetching,
    } = useGetBooksQuery({
        libraryId,
        sortBy: "DateCreated",
        sortDirection: SortDirection.Descending,
        status: status,
    });

    let content = null;
    if (isFetching) {
        content = (
            <Center h={100}>
                <LoadingOverlay visible={true} loaderProps={{ children: <Loader size={30} /> }} />
            </Center>)
    } else if (error) {
        content = (
            <Center h={100}>
                <Button rightSection={<IconRefreshAlert />} onClick={refetch}>{t('actions.retry')}</Button>
            </Center>)
    } else if (books?.data && books.data.length > 0) {
        content = (<Carousel
            slideSize={190}
            slideGap="md"
            loop
            align="start"
            withControls={books.data.length > 1}
        >
            {books.data.map((book) => (
                <Carousel.Slide key={book.id}><BookCard libraryId={libraryId} book={book} compact /></Carousel.Slide>
            ))}
        </Carousel>);
    } else {
        content = (<Center h={100}><Text>{t('books.empty')}</Text></Center>)
    }
    return (<Stack>
        <Group justify="space-between">
            <Title order={3}>{t(`books.withStatus.${status}`)}</Title>
            <Anchor component={Link} underline="hover" to={`/libraries/${libraryId}/books?read=true`}>{t('actions.viewAll')}</Anchor>
        </Group>
        {content}
        <Divider my="md" />
    </Stack>)
}

BooksCarousel.propTypes = {
    libraryId: PropTypes.string,
    status: PropTypes.string
};

export default BooksCarousel;