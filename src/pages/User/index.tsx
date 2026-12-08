import PasswordView from '@/components/PasswordView';
import Permission from '@/components/Permission';
import { getLocaleValue } from '@/i18n';
import { departmentFormat } from '@/utils/department';
import { formatTime } from '@/utils/format';
import { onHistoryChange } from '@/utils/history';
import { showTotal } from '@/utils/pagination';
import { Button, Flex, Pagination, Popconfirm, Space, Spin, Table, Tag } from 'antd';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Department from './components/Department';
import SearchBar from './components/SearchBar';
import useDelete from './hooks/useDelete';
import useDisable from './hooks/useDisable';
import useEnable from './hooks/useEnable';
import useResetPassword from './hooks/useResetPassword';
import styles from './index.module.less';
import useData from './models/useData';
import useDepartment from './models/useDepartment';
import usePage from './models/usePage';
import usePassword from './models/usePassword';

const ACTION_COLUMN_WIDTH = {
  'zh-CN': 256,
  'en-US': 320,
};

export default () => {
  const { mount, unmount, params, onPaginationChange } = usePage();
  const { loading, data, total } = useData();
  const departmentLoading = useDepartment((state) => state.loading);
  const { password, onClose: onPasswordClose } = usePassword();

  const { loading: deleteLoading, onDelete } = useDelete();
  const { loading: disableLoading, onDisable } = useDisable();
  const { loading: enableLoading, onEnable } = useEnable();
  const { loading: passwordLoading, onResetPassword } = useResetPassword();

  const { t } = useTranslation('user');

  const columns = [
    { title: t('column.account'), dataIndex: 'account' },
    { title: t('column.name'), dataIndex: 'name' },
    {
      title: t('column.department'),
      dataIndex: 'department',
      render: departmentFormat,
    },
    {
      title: t('column.roles'),
      dataIndex: 'roles',
      render: (roles: API.Role[]) => (
        <Space wrap size="small">
          {roles.map((role) => (
            <Tag key={role.uuid}>{role.name}</Tag>
          ))}
        </Space>
      ),
    },
    {
      width: 100,
      title: t('column.status'),
      dataIndex: 'status',
      render: (status: API.User['status']) => (
        <Tag color={status === 'enabled' ? 'success' : 'default'}>{t(`status.${status}`)}</Tag>
      ),
    },
    {
      width: 180,
      title: t('column.gmtCreate'),
      dataIndex: 'gmtCreate',
      render: formatTime,
    },
    {
      width: getLocaleValue(ACTION_COLUMN_WIDTH),
      fixed: 'end' as const,
      title: t('column.action'),
      dataIndex: 'userId',
      render: (userId: string, user: API.User) => (
        <Space size="small">
          <Button
            type="link"
            className={styles.action}
            onClick={() => onHistoryChange('/users/detail', { userId })}
          >
            {t('action.detail')}
          </Button>
          <Permission permissions="user:modify">
            <Button
              type="link"
              className={styles.action}
              onClick={() => onHistoryChange('/users/modify', { userId })}
            >
              {t('action.modify')}
            </Button>
          </Permission>
          {user.status === 'enabled' ? (
            <Popconfirm title={t('action.disableConfirm')} onConfirm={() => onDisable(userId)}>
              <Permission permissions="user:disable">
                <Button type="link" className={styles.action}>
                  {t('action.disable')}
                </Button>
              </Permission>
            </Popconfirm>
          ) : (
            <Popconfirm title={t('action.enableConfirm')} onConfirm={() => onEnable(userId)}>
              <Permission permissions="user:enable">
                <Button type="link" className={styles.action}>
                  {t('action.enable')}
                </Button>
              </Permission>
            </Popconfirm>
          )}
          <Popconfirm
            title={t('action.resetPasswordConfirm')}
            onConfirm={() => onResetPassword(userId)}
          >
            <Permission permissions="user:reset-password">
              <Button type="link" className={styles.action}>
                {t('action.resetPassword')}
              </Button>
            </Permission>
          </Popconfirm>
          <Popconfirm title={t('action.deleteConfirm')} onConfirm={() => onDelete(userId)}>
            <Permission permissions="user:delete">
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

    return () => {
      unmount();
      onPasswordClose();
    };
  }, [mount, onPasswordClose, unmount]);

  return (
    <Spin
      spinning={
        loading ||
        departmentLoading ||
        deleteLoading ||
        disableLoading ||
        enableLoading ||
        passwordLoading
      }
      classNames={{ root: styles.user, container: styles.container }}
    >
      <Department />
      <Flex vertical flex="auto" gap="middle" className={styles.users}>
        <SearchBar />
        <Table
          sticky
          pagination={false}
          scroll={{ x: 'max-content' }}
          rowKey="userId"
          columns={columns}
          dataSource={data}
          className={styles.body}
        />
        <Pagination
          showSizeChanger
          align="end"
          aria-label={t('pagination')}
          current={params.pageNum}
          disabled={loading}
          pageSize={params.pageSize}
          total={total}
          className={styles.footer}
          showTotal={showTotal}
          onChange={onPaginationChange}
        />
      </Flex>
      <PasswordView
        description={t('passwordView.description')}
        password={password}
        open={Boolean(password)}
        onClose={onPasswordClose}
      />
    </Spin>
  );
};
