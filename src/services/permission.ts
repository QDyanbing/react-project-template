import Request from '@/utils/request';

/**
 * 创建指定编码的权限。code 通过 URL 查询串传递，Body 只包含业务字段。
 *
 * 权限：`permission:create`。
 */
export const setCreate = (code: string, data: API.PermissionSetParams) =>
  Request.post<API.PermissionSetParams, boolean>(
    `/api/permission?code=${encodeURIComponent(code)}`,
    data,
  );

/**
 * 修改指定权限。
 *
 * 权限：`permission:modify`。
 */
export const setModify = (code: string, data: API.PermissionSetParams) =>
  Request.put<API.PermissionSetParams, boolean>(
    `/api/permission/${encodeURIComponent(code)}`,
    data,
  );

/**
 * 删除指定权限。
 *
 * 权限：`permission:delete`。
 */
export const setDelete = (code: string) =>
  Request.delete<undefined, boolean>(`/api/permission/${encodeURIComponent(code)}`);

/**
 * 按一级权限分页，返回各权限及其子权限。
 *
 * 权限：`permission:view`。
 */
export const getSearch = (data: API.PermissionParams) =>
  Request.get<API.PermissionParams, API.PageResult<API.Permission>>(`/api/permission`, data);

/**
 * 获取权限选项树，节点包含 code、name，子权限放在 children 中。
 *
 * 权限：`role:create`、`role:modify`、`permission:create` 或 `permission:modify`。
 */
export const getOptions = () => Request.get<undefined, API.Permission[]>(`/api/permission/options`);
