import { setTimeout as delay } from 'node:timers/promises';
import type { MockContext, MockRoute } from '../plugins/mock';
import { getPermissionData, getUserData, permissions, roles } from './database';
import { authorize, createError, createSuccess } from './utils';

const createNotFound = () => createError('权限不存在', 404);

const getPermissionGroups = () => {
  const childrenByParent = new Map<string, typeof permissions>();
  for (const permission of permissions) {
    if (!permission.parentCode) continue;
    const siblings = childrenByParent.get(permission.parentCode);
    if (siblings) siblings.push(permission);
    else childrenByParent.set(permission.parentCode, [permission]);
  }
  return permissions
    .filter((permission) => !permission.parentCode)
    .map((root) => ({ root, children: childrenByParent.get(root.code) ?? [] }));
};

const validatePermission = (code: string, data: API.PermissionSetParams) => {
  if (!data.name?.trim()) return createError('请输入权限名称');
  if (data.parentCode === undefined) return;

  const parent = permissions.find((permission) => permission.code === data.parentCode);
  if (!parent || parent.parentCode || parent.code === code) {
    return createError('请选择有效的一级权限作为上级权限');
  }
  if (permissions.some((permission) => permission.parentCode === code)) {
    return createError('请先移出该权限下的二级权限');
  }
};

export default [
  {
    method: 'POST',
    path: `/api/permission`,
    handler: async ({ body, request, url }: MockContext<API.PermissionSetParams>) => {
      const authorization = authorize(request, 'permission:create');
      if (!authorization.authorized) return authorization.response;
      await delay(300);

      const code = url.searchParams.get('code')?.trim();
      if (!code || code === '*' || code === '.' || code === '..')
        return createError('请输入有效的权限编码');
      if (permissions.some((permission) => permission.code === code)) {
        return createError('权限编码已存在');
      }
      const error = validatePermission(code, body);
      if (error) return error;

      permissions.unshift({
        code,
        name: body.name.trim(),
        description: body.description?.trim() || undefined,
        parentCode: body.parentCode,
        creator: getUserData(authorization.user),
        gmtCreate: new Date().toISOString(),
      });
      return createSuccess(true, 201);
    },
  },
  {
    method: 'PUT',
    path: `/api/permission/:code`,
    handler: async ({ body, params, request }: MockContext<API.PermissionSetParams>) => {
      const authorization = authorize(request, 'permission:modify');
      if (!authorization.authorized) return authorization.response;
      await delay(300);

      const permission = permissions.find(({ code }) => code === params.code);
      if (!permission) return createNotFound();
      const error = validatePermission(permission.code, body);
      if (error) return error;

      Object.assign(permission, {
        name: body.name.trim(),
        description: body.description?.trim() || undefined,
        parentCode: body.parentCode,
        modifier: getUserData(authorization.user),
        gmtModify: new Date().toISOString(),
      });
      return createSuccess(true);
    },
  },
  {
    method: 'DELETE',
    path: `/api/permission/:code`,
    handler: async ({ params, request }: MockContext) => {
      const authorization = authorize(request, 'permission:delete');
      if (!authorization.authorized) return authorization.response;
      await delay(300);

      const { code } = params;
      const index = permissions.findIndex((permission) => permission.code === code);
      if (!code || index < 0) return createNotFound();
      if (permissions.some(({ parentCode }) => parentCode === code)) {
        return createError('请先移出该权限下的二级权限');
      }
      if (roles.some(({ permissionCodes }) => permissionCodes.includes(code))) {
        return createError('权限仍被角色使用，无法删除');
      }

      permissions.splice(index, 1);
      return createSuccess(true);
    },
  },
  {
    method: 'GET',
    path: `/api/permission`,
    handler: async ({ request, url }: MockContext) => {
      const authorization = authorize(request, 'permission:view');
      if (!authorization.authorized) return authorization.response;
      await delay(300);

      const code = url.searchParams.get('code');
      const keyword = url.searchParams.get('keyword')?.trim().toLowerCase();
      const pageNum = Number(url.searchParams.get('pageNum')) || 1;
      const pageSize = Number(url.searchParams.get('pageSize')) || 10;
      const start = (pageNum - 1) * pageSize;
      if (code !== null) {
        const matched = permissions.filter((permission) => permission.code === code);
        return createSuccess({
          list: matched.slice(start, start + pageSize).map(getPermissionData),
          total: matched.length,
        });
      }

      const matchesKeyword = (permission: API.Permission) =>
        !keyword ||
        permission.code.toLowerCase().includes(keyword) ||
        permission.name.toLowerCase().includes(keyword);
      const groups = getPermissionGroups().flatMap(({ root, children }) => {
        const rootMatches = matchesKeyword(root);
        const matchedChildren = rootMatches ? children : children.filter(matchesKeyword);
        if (!rootMatches && !matchedChildren.length) return [];
        return [{ root, children: matchedChildren }];
      });
      const list = groups.slice(start, start + pageSize).map(({ root, children }) => {
        const row = getPermissionData(root);
        if (children.length) row.children = children.map(getPermissionData);
        return row;
      });

      return createSuccess({ list, total: groups.length });
    },
  },
  {
    method: 'GET',
    path: `/api/permission/options`,
    handler: async ({ request }: MockContext) => {
      const authorization = authorize(request, [
        'role:create',
        'role:modify',
        'permission:create',
        'permission:modify',
      ]);
      if (!authorization.authorized) return authorization.response;
      await delay(200);

      const options = getPermissionGroups().map(({ root, children }) => ({
        code: root.code,
        name: root.name,
        children: children.map(({ code, name }) => ({ code, name })),
      }));
      return createSuccess(options);
    },
  },
] satisfies MockRoute[];
