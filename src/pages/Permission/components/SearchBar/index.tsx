import Permission from '@/components/Permission';
import styles from '@/theme/searchBar.module.less';
import { PlusOutlined } from '@ant-design/icons';
import { Button, Flex, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import useDataSet from '../../models/useDataSet';
import usePage from '../../models/usePage';

export default () => {
  const { params, onSearch } = usePage();
  const { onCreateShow } = useDataSet();

  const { t } = useTranslation('permission');

  return (
    <Flex gap="medium" justify="space-between" className={styles.searchBar}>
      <Flex flex="auto" gap="medium">
        <Input.Search
          allowClear
          enterButton
          defaultValue={params.keyword}
          placeholder={t('search.keyword')}
          className={styles.item}
          onSearch={onSearch}
        />
      </Flex>
      <Flex gap="medium">
        <Permission permissions="permission:create">
          <Button type="primary" icon={<PlusOutlined />} onClick={onCreateShow}>
            {t('action.create')}
          </Button>
        </Permission>
      </Flex>
    </Flex>
  );
};
