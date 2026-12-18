// Ui Library Imports
import { useTranslation } from 'react-i18next';
import { Anchor, Container, Group, Text } from '@mantine/core';

// Local Imports
import Logo from '../logo';
import { LANGUAGE_TOOLS } from '@/config';

import classes from './appFooter.module.css';
//----------------------------------------------

// Language/theme preferences live in the header's settings drawer now, so the footer no longer
// needs to host those controls - just the logo, the sibling-tool links and the copyright line.
const AppFooter = () => {
  const { t } = useTranslation();
  return (
    <div className={classes.footer}>
      <Container className={classes.inner}>
        <Logo showName={true} />
        <Group gap="md" className={classes.links} visibleFrom="sm">
          <Anchor size="sm" href={LANGUAGE_TOOLS}>{t('header.dictionaries')}</Anchor>
          <Anchor size="sm" href="https://fonts.nawishta.co.uk">{t('header.fonts')}</Anchor>
          <Anchor size="sm" href="https://tools.nawishta.co.uk">{t('header.tools')}</Anchor>
        </Group>
        <Text size="xs" c="dimmed">{t('footer.copyrights')}</Text>
      </Container>
    </div>
  );
}


export default AppFooter;