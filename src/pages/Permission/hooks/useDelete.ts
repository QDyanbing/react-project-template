import { setDelete } from '@/services/permission';
import { useRequest } from 'ahooks';
import { App } from 'antd';
import { useTranslation } from 'react-i18next';
import useData from '../models/useData';

export default () => {
  const { onRefresh } = useData.getState();

  const { t } = useTranslation('permission');

  const { message } = App.useApp();

  const { loading, runAsync } = useRequest(setDelete, { manual: true });

  const onDelete = async (code: string) => {
    const result = await runAsync(code);
    if (!result) return;
    message.success(t('message.deleteSuccess'));
    onRefresh();
  };

  return {
    loading,
    onDelete,
  };
};
