// Ui Library Imports
import { useTranslation } from 'react-i18next';
import { Anchor, Container, Group } from '@mantine/core';

// Local Imports
import Logo from '../logo';
import AppearanceMenu from './appearanceMenu';
import LanguageToggle from './languageToggle';
import { LANGUAGE_TOOLS } from '@/config';

import classes from './appFooter.module.css';
//----------------------------------------------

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
        <Group gap="sm" className={classes.appearance}>
          <LanguageToggle />
          <AppearanceMenu />
        </Group>
      </Container>
    </div>
  );
}


export default AppFooter;