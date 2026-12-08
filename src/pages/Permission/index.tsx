import Permission from '@/components/Permission';
import { getLocaleValue } from '@/i18n';
import { formatDate } from '@/utils/format';
import { showTotal } from '@/utils/pagination';
import { RightOutlined } from '@ant-design/icons';
import { Button, Pagination, Popconfirm, Space, Spin, Table, Typography } from 'antd';
import { useEffect, useState, type Key } from 'react';
import { useTranslation } from 'react-i18next';
import DataSet from './components/DataSet';
import SearchBar from './components/SearchBar';
import useDelete from './hooks/useDelete';
import styles from './index.module.less';
import useData from './models/useData';
import useDataSet from './models/useDataSet';
import usePage from './models/usePage';

const ACTION_COLUMN_WIDTH = {
  'zh-CN': 100,
  'en-US': 116,
};

const getExpandedKeys = (permissions: API.Permission[]): string[] =>
  permissions.flatMap(({ code, children }) =>
    children?.length ? [code, ...getExpandedKeys(children)] : [],
  );

export default () => {
  const { mount, unmount, params, onPaginationChange } = usePage();
  const { loading, data, total } = useData();
  const { open, onModifyShow } = useDataSet();

  const { loading: deleteLoading, onDelete } = useDelete();

  const { t } = useTranslation('permission');

  const [expansion, setExpansion] = useState<{
    params: API.PermissionParams;
    keys: readonly Key[];
  }>();
  const searchExpandedKeys = params.keyword?.trim() ? getExpandedKeys(data) : [];
  const expandedRowKeys = expansion?.params === params ? expansion.keys : searchExpandedKeys;

  const columns = [
    {
      title: t('column.name'),
      dataIndex: 'name',
      render: (name: string, { parent }: API.Permission) => {
        if (!parent) return <Typography.Text strong>{name}</Typography.Text>;

        const ancestors: API.Permission[] = [];
        for (let node: API.Permission | undefined = parent; node; node = node.parent) {
          ancestors.push(node);
        }
        return (
          <Space size="small" separator={<RightOutlined />}>
            {ancestors.reverse().map((ancestor) => (
              <Typography.Text key={ancestor.code} type="secondary">
                {ancestor.name}
              </Typography.Text>
            ))}
            <Typography.Text>{name}</Typography.Text>
          </Space>
        );
      },
    },
    { title: t('column.code'), dataIndex: 'code' },
    {
      title: t('column.description'),
      dataIndex: 'description',
      width: 200,
      ellipsis: true,
      render: (description?: string) => description || '—',
    },
    {
      title: t('column.creator'),
      dataIndex: 'creator',
      render: (user?: API.User) => user?.name ?? '—',
    },
    {
      title: t('column.gmtCreate'),
      dataIndex: 'gmtCreate',
      render: (value?: string) => (value ? formatDate(value) : '—'),
    },
    {
      title: t('column.modifier'),
      dataIndex: 'modifier',
      render: (user?: API.User) => user?.name ?? '—',
    },
    {
      title: t('column.gmtModify'),
      dataIndex: 'gmtModify',
      render: (value?: string) => (value ? formatDate(value) : '—'),
    },
    {
      width: getLocaleValue(ACTION_COLUMN_WIDTH),
      title: t('column.action'),
      dataIndex: 'code',
      render: (code: string, permission: API.Permission) => (
        <Space size="small">
          <Permission permissions="permission:modify">
            <Button type="link" className={styles.action} onClick={() => onModifyShow(permission)}>
              {t('action.modify')}
            </Button>
          </Permission>
          <Popconfirm title={t('action.deleteConfirm')} onConfirm={() => onDelete(code)}>
            <Permission permissions="permission:delete">
              <Button danger type="link" className={styles.action}>
                {t('action.delete')}
              </Button>
            </Permission>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  useEffect(() => {
    mount();

    return unmount;
  }, [mount, unmount]);

  return (
    <Spin
      spinning={loading || deleteLoading}
      classNames={{ root: styles.permission, container: styles.container }}
    >
      <SearchBar />
      <Table
        sticky
        pagination={false}
        rowKey="code"
        columns={columns}
        dataSource={data}
        expandable={{
          expandedRowKeys,
          onExpandedRowsChange: (keys) => setExpansion({ params, keys }),
        }}
        scroll={{ x: 'max-content' }}
        className={styles.body}
        classNames={{ header: { cell: styles.cell }, body: { cell: styles.cell } }}
      />
      <Pagination
        showSizeChanger
        align="end"
        current={params.pageNum}
        disabled={loading}
        pageSize={params.pageSize}
        total={total}
        className={styles.footer}
        showTotal={showTotal}
        onChange={onPaginationChange}
      />
      {open && <DataSet />}
    </Spin>
  );
};
