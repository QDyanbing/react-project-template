import Permission from '@/components/Permission';
import useCurrentUser from '@/models/useCurrentUser';
import { hasPermission } from '@/utils/access';
import { EllipsisOutlined, PlusOutlined } from '@ant-design/icons';
import { App, Button, Dropdown, Flex, Tree, Typography } from 'antd';
import type { BasicDataNode } from 'antd/es/tree';
import { useTranslation } from 'react-i18next';
import useDepartmentDelete from '../../hooks/useDepartmentDelete';
import useDepartment from '../../models/useDepartment';
import useDepartmentSet from '../../models/useDepartmentSet';
import usePage from '../../models/usePage';
import DepartmentSet from '../DepartmentSet';
import styles from './index.module.less';

export default () => {
  const permissions = useCurrentUser((state) => state.data?.permissions) ?? [];
  const { params, onDepartmentChange } = usePage();
  const { data } = useDepartment();
  const { open, onCreateShow, onModifyShow } = useDepartmentSet();

  const { onDelete } = useDepartmentDelete();

  const { t } = useTranslation('user');
  const { modal } = App.useApp();

  const canCreate = hasPermission(permissions, ['user:create']);
  const canModify = hasPermission(permissions, ['user:modify']);
  const canDelete = hasPermission(permissions, ['user:delete']);

  return (
    <Flex
      vertical
      component="aside"
      gap="small"
      className={styles.department}
      aria-label={t('department.title')}
    >
      <Flex align="center" justify="space-between">
        <Typography.Text strong>{t('department.title')}</Typography.Text>
        <Permission permissions="user:create">
          <Button
            type="text"
            size="small"
            icon={<PlusOutlined />}
            aria-label={t('department.createRoot')}
            title={t('department.createRoot')}
            onClick={() => onCreateShow()}
          />
        </Permission>
      </Flex>
      {data.length > 0 && (
        <Tree<API.Department & BasicDataNode>
          blockNode
          defaultExpandAll
          treeData={data}
          fieldNames={{ key: 'uuid', title: 'name', children: 'children' }}
          selectedKeys={params.departmentUuid ? [params.departmentUuid] : []}
          onSelect={([key]) => onDepartmentChange(typeof key === 'string' ? key : undefined)}
          titleRender={(department) => (
            <Flex component="span" className={styles.node} align="center" justify="space-between">
              <Typography.Text ellipsis title={department.name}>
                {department.name}
              </Typography.Text>
              <Flex
                component="span"
                className={styles.actions}
                onClick={(event) => event.stopPropagation()}
                onDoubleClick={(event) => event.stopPropagation()}
              >
                <Dropdown
                  trigger={['hover', 'click']}
                  placement="bottomRight"
                  disabled={!canCreate && !canModify && !canDelete}
                  menu={{
                    items: [
                      {
                        key: 'create',
                        label: t('department.createChild'),
                        disabled: !canCreate,
                        onClick: () => onCreateShow(department.uuid),
                      },
                      {
                        key: 'modify',
                        label: t('department.modify'),
                        disabled: !canModify,
                        onClick: () => onModifyShow(department),
                      },
                      {
                        key: 'delete',
                        label: t('department.delete'),
                        disabled: !canDelete,
                        danger: true,
                        onClick: () => {
                          modal.confirm({
                            title: t('department.deleteConfirm', { name: department.name }),
                            okButtonProps: { danger: true },
                            onOk: () => onDelete(department.uuid),
                          });
                        },
                      },
                    ],
                  }}
                >
                  <Button
                    type="text"
                    size="small"
                    icon={<EllipsisOutlined />}
                    aria-haspopup="menu"
                    aria-label={t('department.more', { name: department.name })}
                    title={t('department.more', { name: department.name })}
                  />
                </Dropdown>
              </Flex>
            </Flex>
          )}
        />
      )}
      {open && <DepartmentSet />}
    </Flex>
  );
};
