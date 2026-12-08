import Request from '@/utils/request';

/**
 * 创建部门。
 *
 * 权限：`user:create`。
 */
export const setCreate = (data: API.DepartmentSetParams) =>
  Request.post<API.DepartmentSetParams, boolean>(`/api/department`, data);

/**
 * 修改指定部门的资料。
 *
 * 权限：`user:modify`。
 */
export const setModify = (uuid: string, data: API.DepartmentSetParams) =>
  Request.put<API.DepartmentSetParams, boolean>(`/api/department/${uuid}`, data);

/**
 * 删除指定部门。
 *
 * 权限：`user:delete`。
 */
export const setDelete = (uuid: string) =>
  Request.delete<undefined, boolean>(`/api/department/${uuid}`);

/**
 * 获取用户管理和用户表单共用的完整部门树。
 *
 * 权限：`user:view`、`user:create` 或 `user:modify`。
 */
export const getDepartment = () => Request.get<undefined, API.Department[]>(`/api/department`);
