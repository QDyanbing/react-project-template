import { setModify } from '@/services/permission';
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

  const { loading, runAsync } = useRequest(setModify, { manual: true });

  const onModify = async (data: API.PermissionSetParams) => {
    const { data: permission } = useDataSet.getState();
    if (!permission) return;
    const result = await runAsync(permission.code, data);
    if (!result) return;
    message.success(t('message.modifySuccess'));
    onClose();
    onRefresh();
  };

  return {
    loading,
    onModify,
  };
};
