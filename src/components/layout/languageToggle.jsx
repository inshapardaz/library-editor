import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { ActionIcon, Avatar, Button, Menu } from '@mantine/core';

// Local Imports
import { languages, selectedLanguage, setLocale } from '@/store/slices/uiSlice';
//----------------------------------------------

const LanguageAvatar = ({ language, color = 'grey' }) => (
    <Avatar radius="sm" size="sm" color={color}>{language ? language.key : '-'}</Avatar>
);

LanguageAvatar.propTypes = {
    language: PropTypes.object,
    color: PropTypes.string,
};

// Shows the current language as a small avatar in a bordered square, matching main-site's
// language switch; opens a menu to pick any language (a button row on narrow screens instead,
// since a menu needs more room to hit than a footer control gets there).
const LanguageToggle = () => {
    const dispatch = useDispatch();
    const lang = useSelector(selectedLanguage);
    const { i18n, t } = useTranslation();

    const onLanguageSelected = (val) => {
        i18n.changeLanguage(val);
        dispatch(setLocale(val));
    };

    return (
        <>
            <Button.Group hiddenFrom="sm">
                {Object.values(languages).map((item) => (
                    <Button
                        key={item.key}
                        variant="transparent"
                        disabled={item?.key === lang?.key}
                        onClick={() => onLanguageSelected(item.key)}
                    >
                        {item.key}
                    </Button>
                ))}
            </Button.Group>
            <Menu shadow="md" width={200} visibleFrom="sm">
                <Menu.Target>
                    <ActionIcon variant="default" size="lg" radius="md" aria-label={t('appearance.language')}>
                        <LanguageAvatar language={lang} />
                    </ActionIcon>
                </Menu.Target>

                <Menu.Dropdown>
                    {Object.values(languages).map((item) => (
                        <Menu.Item
                            key={item.key}
                            onClick={() => onLanguageSelected(item.key)}
                            leftSection={<LanguageAvatar language={item} />}
                        >
                            {item.name}
                        </Menu.Item>
                    ))}
                </Menu.Dropdown>
            </Menu>
        </>
    );
};

export default LanguageToggle;
