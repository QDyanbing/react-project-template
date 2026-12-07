import { setCreate } from '@/services/permission';
import { useRequest } from 'ahooks';
import { App } from 'antd';
import { useTranslation } from 'react-i18next';
import useData from '../models/useData';
import useDataSet from '../models/useDataSet';

export default () => {
  const { onRefresh } = useData.getState();
  const { onClose } = useDataSet.getState();

  const { t } = useTranslation('permission');

  const { message } = App.useApp();

  const { loading, runAsync } = useRequest(setCreate, { manual: true });

  const onCreate = async (code: string, data: API.PermissionSetParams) => {
    const result = await runAsync(code, data);
    if (!result) return;
    message.success(t('message.createSuccess'));
    onClose();
    onRefresh();
  };

  return {
    loading,
    onCreate,
  };
};
