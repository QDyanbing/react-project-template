import { setModify } from '@/services/department';
import { useRequest } from 'ahooks';
import { App } from 'antd';
import { useTranslation } from 'react-i18next';
import useData from '../models/useData';
import useDepartment from '../models/useDepartment';
import useDepartmentSet from '../models/useDepartmentSet';

export default () => {
  const { onRefresh } = useData.getState();
  const { onRefresh: onDepartmentRefresh } = useDepartment.getState();
  const { onClose } = useDepartmentSet.getState();

  const { t } = useTranslation('user');

  const { message } = App.useApp();

  const { loading, runAsync } = useRequest(setModify, { manual: true });

  const onModify = async (data: API.DepartmentSetParams) => {
    const { data: department } = useDepartmentSet.getState();
    if (!department) return;
    const result = await runAsync(department.uuid, data);
    if (!result) return;
    message.success(t('department.modifySuccess'));
    onClose();
    onRefresh();
    onDepartmentRefresh();
  };

  return {
    loading,
    onModify,
  };
};
