import { useTranslation } from 'react-i18next';

// Local imports
import { IconShield } from '@/components/icons';
import ErrorPage from '@/components/errorPage';
//--------------------------------

const Erro403Page = () => {
    const { t } = useTranslation();
    return (
        <ErrorPage
            code="403"
            icon={<IconShield />}
            title={t('403.title')}
            description={t('403.description')}
            actionLabel={t('403.action')} />
    );
}

export default Erro403Page;
