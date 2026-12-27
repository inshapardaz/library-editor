import PropTypes from 'prop-types';

// UI library imports
import { UnstyledButton } from '@mantine/core';

// Local imports
import classes from './items.module.css';
import { IconAdd } from '@/components/icons';
import ChapterEditForm from './chapterEditForm';
//------ ---------------------------------------
const AddChapterListItem = ({ t, libraryId, bookId }) => {
    return (<ChapterEditForm libraryId={libraryId} bookId={bookId}>
        <UnstyledButton className={classes.addItem}>
            <IconAdd height={20} style={{ color: 'var(--ink-soft)' }} />
            {t('chapter.actions.add.title')}
        </UnstyledButton>
    </ChapterEditForm>);
};

AddChapterListItem.propTypes = {
    t: PropTypes.any,
    libraryId: PropTypes.any,
    bookId: PropTypes.any,
};

export default AddChapterListItem;
