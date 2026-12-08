import { setDelete } from '@/services/department';
import { useRequest } from 'ahooks';
import { App } from 'antd';
import { useTranslation } from 'react-i18next';
import useDepartment from '../models/useDepartment';

export default () => {
  const { onRefresh } = useDepartment.getState();

  const { t } = useTranslation('user');

  const { message } = App.useApp();

  const { loading, runAsync } = useRequest(setDelete, { manual: true });

  const onDelete = async (uuid: string) => {
    const result = await runAsync(uuid);
    if (!result) return;
    message.success(t('department.deleteSuccess'));
    onRefresh();
  };

  return {
    loading,
    onDelete,
  };
};
