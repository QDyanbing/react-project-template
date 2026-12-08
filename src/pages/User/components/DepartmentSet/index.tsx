import { Form, Input, Modal } from 'antd';
import { useTranslation } from 'react-i18next';
import useDepartmentCreate from '../../hooks/useDepartmentCreate';
import useDepartmentModify from '../../hooks/useDepartmentModify';
import useDepartmentSet from '../../models/useDepartmentSet';

type FormValues = Pick<API.DepartmentSetParams, 'name'>;

export default () => {
  const { data, parentUuid, onClose } = useDepartmentSet();

  const { loading: createLoading, onCreate } = useDepartmentCreate();
  const { loading: modifyLoading, onModify } = useDepartmentModify();

  const [form] = Form.useForm<FormValues>();
  const { t } = useTranslation('user');
  const isSaving = createLoading || modifyLoading;
  const createTitle = parentUuid ? 'department.createChild' : 'department.createRoot';

  const onFinish = async (values: FormValues) => {
    if (data) {
      await onModify(values);
    } else {
      await onCreate(values);
    }
  };

  return (
    <Modal
      centered
      open
      title={t(data ? 'department.modify' : createTitle)}
      okText={t('department.save')}
      cancelText={t('department.cancel')}
      closable={!isSaving}
      confirmLoading={isSaving}
      cancelButtonProps={{ disabled: isSaving }}
      onOk={form.submit}
      onCancel={isSaving ? undefined : onClose}
    >
      <Form layout="vertical" form={form} initialValues={{ name: data?.name }} onFinish={onFinish}>
        <Form.Item
          name="name"
          label={t('department.name')}
          rules={[{ required: true, whitespace: true, message: t('department.required') }]}
        >
          <Input />
        </Form.Item>
      </Form>
    </Modal>
  );
};
