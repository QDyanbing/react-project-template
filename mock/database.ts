export interface MockUser extends Omit<API.User, 'roles'> {
  password: string;
  roleUuids: string[];
}

export interface MockRole extends API.RoleSetParams {
  uuid: string;
  gmtCreate: string;
}

interface MockPermission extends Omit<API.Permission, 'parent' | 'children'> {
  parentCode?: string;
}

const initialPermissions: MockPermission[] = [
  { code: 'user', name: '用户管理' },
  { code: 'user:view', name: '查看用户', description: '查看用户列表和详情', parentCode: 'user' },
  { code: 'user:create', name: '新增用户', parentCode: 'user' },
  { code: 'user:modify', name: '修改用户', parentCode: 'user' },
  { code: 'user:delete', name: '删除用户', parentCode: 'user' },
  { code: 'user:enable', name: '启用用户', parentCode: 'user' },
  { code: 'user:disable', name: '禁用用户', parentCode: 'user' },
  { code: 'user:reset-password', name: '重置用户密码', parentCode: 'user' },
  { code: 'role', name: '角色管理' },
  { code: 'role:view', name: '查看角色', description: '查看角色列表和详情', parentCode: 'role' },
  { code: 'role:create', name: '新增角色', parentCode: 'role' },
  { code: 'role:modify', name: '修改角色', parentCode: 'role' },
  { code: 'role:delete', name: '删除角色', parentCode: 'role' },
  { code: 'permission', name: '权限管理' },
  { code: 'permission:view', name: '查看权限', parentCode: 'permission' },
  { code: 'permission:create', name: '新增权限', parentCode: 'permission' },
  { code: 'permission:modify', name: '修改权限', parentCode: 'permission' },
  { code: 'permission:delete', name: '删除权限', parentCode: 'permission' },
].map((permission) => ({
  ...permission,
  gmtCreate: '2026-01-01 09:00:00',
}));

const initialRoles: MockRole[] = [
  {
    uuid: '10000000-0000-4000-8000-000000000001',
    name: '超级管理员',
    description: '负责用户、角色和权限的配置与维护',
    permissionCodes: [
      'user:view',
      'user:create',
      'user:modify',
      'user:delete',
      'user:enable',
      'user:disable',
      'user:reset-password',
      'role:view',
      'role:create',
      'role:modify',
      'role:delete',
      'permission:view',
      'permission:create',
      'permission:modify',
      'permission:delete',
    ],
    gmtCreate: '2026-01-01 09:00:00',
  },
  {
    uuid: '10000000-0000-4000-8000-000000000002',
    name: '运营人员',
    description: '负责用户和角色的日常查看与维护',
    permissionCodes: ['user:view', 'user:modify', 'user:enable', 'user:disable', 'role:view'],
    gmtCreate: '2026-01-02 09:00:00',
  },
  {
    uuid: '10000000-0000-4000-8000-000000000003',
    name: '只读人员',
    description: '仅可查看基础管理数据',
    permissionCodes: ['user:view', 'role:view'],
    gmtCreate: '2026-01-03 09:00:00',
  },
];

const initialUsers: MockUser[] = [
  {
    userId: '0101000000000000000130',
    account: 'admin',
    password: '123456',
    name: '管理员',
    email: 'admin@example.com',
    phone: '13800000000',
    roleUuids: ['10000000-0000-4000-8000-000000000001'],
    status: 'enabled',
    gmtCreate: '2026-01-01 09:00:00',
  },
  {
    userId: '0101000100000000000271',
    account: 'operator',
    password: '123456',
    name: '运营人员',
    email: 'operator@example.com',
    roleUuids: ['10000000-0000-4000-8000-000000000002'],
    status: 'enabled',
    gmtCreate: '2026-01-02 09:00:00',
  },
  {
    userId: '0101000100000000000368',
    account: 'viewer',
    password: '123456',
    name: '只读人员',
    roleUuids: ['10000000-0000-4000-8000-000000000003'],
    status: 'disabled',
    gmtCreate: '2026-01-03 09:00:00',
  },
];

const initialDatabase = {
  permissions: initialPermissions,
  roles: initialRoles,
  users: initialUsers,
  tokens: new Map<string, string>(),
};

// 热更新后的路由与正在处理的请求共用同一份会话和用户数据。
const hotData: { database?: typeof initialDatabase } = import.meta.hot?.data ?? {};
export const { permissions, roles, users, tokens } = (hotData.database ??= initialDatabase);

// 角色内的权限保留层级和日期，避免从角色再次展开操作人的角色。
const getRolePermissionData = ({
  code,
  name,
  description,
  parentCode,
  gmtCreate,
  gmtModify,
}: MockPermission): API.Permission => {
  const parent = parentCode
    ? permissions.find((permission) => permission.code === parentCode)
    : undefined;

  return {
    code,
    name,
    description,
    parent: parent && getRolePermissionData(parent),
    gmtCreate,
    gmtModify,
  };
};

export const getPermissionData = (permission: MockPermission): API.Permission => ({
  ...getRolePermissionData(permission),
  creator: typeof permission.creator === 'object' ? permission.creator : undefined,
  modifier: typeof permission.modifier === 'object' ? permission.modifier : undefined,
});

export const getRoleData = (role: MockRole): API.Role => ({
  uuid: role.uuid,
  name: role.name,
  description: role.description,
  permissions: permissions
    .filter(({ code }) => role.permissionCodes.includes(code))
    .map(getRolePermissionData),
  userCount: users.filter(({ roleUuids }) => roleUuids.includes(role.uuid)).length,
  gmtCreate: role.gmtCreate,
});

export const getUserData = (user: MockUser): API.User => ({
  userId: user.userId,
  account: user.account,
  name: user.name,
  email: user.email,
  phone: user.phone,
  roles: roles.filter(({ uuid }) => user.roleUuids.includes(uuid)).map(getRoleData),
  status: user.status,
  gmtCreate: user.gmtCreate,
});

export const getAccountData = (user: MockUser): API.Account => {
  const data = getUserData(user);
  const userRoles = roles.filter(({ uuid }) => user.roleUuids.includes(uuid));
  const permissionCodes = new Set(userRoles.flatMap(({ permissionCodes }) => permissionCodes));

  return {
    userId: data.userId,
    account: data.account,
    name: data.name,
    email: data.email,
    phone: data.phone,
    roles: data.roles,
    permissions: permissions.filter(({ code }) => permissionCodes.has(code)).map(getPermissionData),
  };
};
