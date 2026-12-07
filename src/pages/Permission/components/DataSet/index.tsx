import { Form, Input, Modal, Select } from 'antd';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import useCreate from '../../hooks/useCreate';
import useModify from '../../hooks/useModify';
import useDataSet from '../../models/useDataSet';
import usePermissionOptions from '../../models/usePermissionOptions';

interface FormValues {
  code: string;
  name: string;
  description?: string;
  parent?: { value: string; label: string };
}

export default () => {
  const { data, onClose } = useDataSet();
  const { loading, data: permissions } = usePermissionOptions();

  const { loading: createLoading, onCreate } = useCreate();
  const { loading: modifyLoading, onModify } = useModify();

  const [form] = Form.useForm<FormValues>();

  const { t } = useTranslation('permission');

  const isSaving = createLoading || modifyLoading;

  const onFinish = async ({ code, name, description, parent }: FormValues) => {
    const params = { name, description, parentCode: parent?.value };
    if (data) {
      await onModify(params);
    } else {
      await onCreate(code, params);
    }
  };

  useEffect(() => {
    if (data) {
      const { code, name, description, parent } = data;
      form.setFieldsValue({
        code,
        name,
        description,
        parent: parent && { value: parent.code, label: parent.name },
      });
    } else {
      form.resetFields();
    }
  }, [data, form]);

  return (
    <Modal
      centered
      open
      title={t(data ? 'form.modify' : 'action.create')}
      okText={t('form.save')}
      cancelText={t('form.cancel')}
      closable={!isSaving}
      confirmLoading={isSaving}
      cancelButtonProps={{ disabled: isSaving }}
      onOk={form.submit}
      onCancel={isSaving ? undefined : onClose}
    >
      <Form layout="vertical" form={form} onFinish={onFinish}>
        <Form.Item
          name="code"
          label={t('form.code')}
          rules={[{ required: true, whitespace: true, message: t('form.required') }]}
        >
          <Input disabled={data !== undefined} placeholder={t('form.codePlaceholder')} />
        </Form.Item>
        <Form.Item
          name="name"
          label={t('form.name')}
          rules={[{ required: true, whitespace: true, message: t('form.required') }]}
        >
          <Input placeholder={t('form.namePlaceholder')} />
        </Form.Item>
        <Form.Item name="description" label={t('form.description')}>
          <Input.TextArea placeholder={t('form.descriptionPlaceholder')} />
        </Form.Item>
        <Form.Item name="parent" label={t('form.parent')}>
          <Select
            allowClear
            labelInValue
            fieldNames={{ label: 'name', value: 'code' }}
            options={permissions}
            loading={loading}
            disabled={loading}
            placeholder={t('form.parentPlaceholder')}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
