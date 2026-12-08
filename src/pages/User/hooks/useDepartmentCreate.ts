import { setCreate } from '@/services/department';
import { useRequest } from 'ahooks';
import { App } from 'antd';
import { useTranslation } from 'react-i18next';
import useDepartment from '../models/useDepartment';
import useDepartmentSet from '../models/useDepartmentSet';

export default () => {
  const { onRefresh } = useDepartment.getState();
  const { onClose } = useDepartmentSet.getState();

  const { t } = useTranslation('user');

  const { message } = App.useApp();

  const { loading, runAsync } = useRequest(setCreate, { manual: true });

  const onCreate = async ({ name }: Pick<API.DepartmentSetParams, 'name'>) => {
    const { parentUuid } = useDepartmentSet.getState();
    const result = await runAsync({ name, parentUuid });
    if (!result) return;
    message.success(t('department.createSuccess'));
    onClose();
    onRefresh();
  };

  return {
    loading,
    onCreate,
  };
};
