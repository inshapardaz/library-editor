import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

// Ui Library Import

// Local imports
import { IconBooks } from '@/components/icons';
import IconText from '@/components/iconText';
//-----------------------------------------

const BookSeriesInfo = ({ book, iconSize = 24 }) => {
    const { libraryId } = useParams();
    const { t } = useTranslation();

    if (book && book.seriesName) {
        if (book.seriesIndex && book.seriesIndex > 0) {
            return (<IconText size="sm" gap={4} link={`/libraries/${libraryId}/books?series=${book.seriesId}&sortBy=seriesIndex&sortDirection=ascending`}
                icon={<IconBooks height={iconSize} style={{ color: 'var(--ink-soft)' }} />}
                text={t("book.series.seriesAndIndexLabel", { name: book.seriesName, index: book.seriesIndex })}
            />);
        } else {
            return (<IconText size="sm" gap={4} link={`/libraries/${libraryId}/books?series=${book.seriesId}&sortBy=seriesIndex&sortDirection=ascending`}
                icon={<IconBooks height={iconSize} style={{ color: 'var(--ink-soft)' }} />}
                text={t("book.series.indexLabel", { name: book.seriesName })}
            />);
        }
    }

    return null;
}

BookSeriesInfo.propTypes = {
    iconSize: PropTypes.number,
    book: PropTypes.shape({
        seriesId: PropTypes.number,
        seriesIndex: PropTypes.number,
        seriesName: PropTypes.string
    })
};

export default BookSeriesInfo;