// Ui Library Imports
import { useTranslation } from 'react-i18next';
import { Container, Text } from '@mantine/core';

import classes from './appFooter.module.css';
//----------------------------------------------

// Language/theme preferences live in the header's settings drawer now, so the footer no longer
// needs to host those controls - just the copyright line.
const AppFooter = () => {
  const { t } = useTranslation();
  return (
    <div className={classes.footer}>
      <Container className={classes.inner}>
        <Text size="xs" c="dimmed">{t('footer.copyrights')}</Text>
      </Container>
    </div>
  );
}


export default AppFooter;