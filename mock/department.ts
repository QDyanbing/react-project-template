import { setTimeout as delay } from 'node:timers/promises';
import type { MockContext, MockRoute } from '../plugins/mock';
import { departments, getDepartments, getDepartmentUuids, users } from './database';
import { authorize, createError, createSuccess } from './utils';

const createNotFound = () => createError('部门不存在', 404);

const hasDuplicate = (data: API.DepartmentSetParams, uuid?: string) =>
  departments.some(
    (department) =>
      department.uuid !== uuid &&
      department.name.trim().toLowerCase() === data.name.trim().toLowerCase(),
  );

const validateParent = (parentUuid?: string, uuid?: string) => {
  if (parentUuid === undefined) return;
  if (!departments.some((department) => department.uuid === parentUuid))
    return createError('上级部门不存在');
  if (uuid && getDepartmentUuids(uuid).includes(parentUuid))
    return createError('上级部门不能是当前部门或其子部门');
};

export default [
  {
    method: 'POST',
    path: `/api/department`,
    handler: async ({ body, request }: MockContext<API.DepartmentSetParams>) => {
      const authorization = authorize(request, 'user:create');
      if (!authorization.authorized) return authorization.response;
      await delay(300);

      if (!body?.name?.trim()) return createError('部门名称不能为空');
      if (hasDuplicate(body)) return createError('部门名称已存在');

      const error = validateParent(body.parentUuid);
      if (error) return error;

      departments.unshift({
        parentUuid: body.parentUuid,
        name: body.name.trim(),
        uuid: crypto.randomUUID(),
      });

      return createSuccess(true, 201);
    },
  },
  {
    method: 'PUT',
    path: `/api/department/:uuid`,
    handler: async ({ body, params, request }: MockContext<API.DepartmentSetParams>) => {
      const authorization = authorize(request, 'user:modify');
      if (!authorization.authorized) return authorization.response;
      await delay(300);
      const department = departments.find(({ uuid }) => uuid === params.uuid);

      if (!department) return createNotFound();
      if (!body?.name?.trim()) return createError('部门名称不能为空');
      if (hasDuplicate(body, department.uuid)) return createError('部门名称已存在');

      const error = validateParent(body.parentUuid, department.uuid);
      if (error) return error;

      if (body.parentUuid !== undefined) department.parentUuid = body.parentUuid;
      department.name = body.name.trim();

      return createSuccess(true);
    },
  },
  {
    method: 'DELETE',
    path: `/api/department/:uuid`,
    handler: async ({ params, request }: MockContext) => {
      const authorization = authorize(request, 'user:delete');
      if (!authorization.authorized) return authorization.response;
      await delay(300);
      const { uuid } = params;
      const index = departments.findIndex((department) => department.uuid === uuid);

      if (!uuid || index < 0) return createNotFound();
      if (departments.some((department) => department.parentUuid === uuid))
        return createError('请先移出该部门下的子部门');
      if (users.some(({ departmentUuid }) => departmentUuid === uuid)) {
        return createError('部门仍被用户使用，无法删除');
      }

      departments.splice(index, 1);

      return createSuccess(true);
    },
  },
  {
    method: 'GET',
    path: `/api/department`,
    handler: async ({ request }: MockContext) => {
      const authorization = authorize(request, ['user:view', 'user:create', 'user:modify']);
      if (!authorization.authorized) return authorization.response;
      await delay(200);

      return createSuccess(getDepartments());
    },
  },
] satisfies MockRoute[];
