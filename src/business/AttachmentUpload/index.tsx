import { downloadFile } from '@/utils/download';
import { UploadOutlined } from '@ant-design/icons';
import { useRequest } from 'ahooks';
import { App, Button, Upload, type UploadProps } from 'antd';
import { useTranslation } from 'react-i18next';
import { setDownload, setUpload, type FileAttachment } from './service';

interface AttachmentUploadProps {
  value?: FileAttachment[];
  disabled?: boolean;
  onChange?: (value?: FileAttachment[]) => void;
}

export default ({ value, disabled, onChange }: AttachmentUploadProps) => {
  const { message } = App.useApp();

  const { t } = useTranslation('attachmentUpload');

  const { loading: uploading, runAsync: onUpload } = useRequest(setUpload, { manual: true });

  const { loading: downloading, runAsync: onDownload } = useRequest(setDownload, { manual: true });

  const customUpload: UploadProps['customRequest'] = async ({ file }) => {
    const { data } = await onUpload(file as File);
    if (data) {
      onChange?.([...(value || []), data]);
    } else {
      message.error(t('uploadFailed'));
    }
  };

  const customDownload: UploadProps<FileAttachment>['onDownload'] = async ({ uid, name }) => {
    const { data } = await onDownload(uid);
    downloadFile(data, name);
  };

  const onRemove: UploadProps<FileAttachment>['onRemove'] = ({ uid }) => {
    onChange?.(value?.filter(({ uuid }) => uuid !== uid));
  };

  return (
    <Upload
      fileList={(value || []).map((item) => ({ uid: item.uuid, name: item.name, status: 'done' }))}
      disabled={disabled || uploading || downloading}
      showUploadList={{ showDownloadIcon: !disabled && !uploading && !downloading }}
      customRequest={customUpload}
      onDownload={customDownload}
      onRemove={onRemove}
    >
      <Button loading={uploading} disabled={disabled} icon={<UploadOutlined />}>
        {t('upload')}
      </Button>
    </Upload>
  );
};
