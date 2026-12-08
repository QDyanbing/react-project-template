import type { APIRequestContext, Page } from '@playwright/test';
import { appendFile, readFile, rm } from 'node:fs/promises';
import { AUTH_DIRECTORY, getAuthorization } from '../helpers/session';

const DEPARTMENT_FILE = `${AUTH_DIRECTORY}/departments`;

export const registerDepartment = async (name: string) => {
  await appendFile(DEPARTMENT_FILE, `${name}\n`);
};

const getDepartmentNames = async () => {
  try {
    const content = await readFile(DEPARTMENT_FILE, 'utf8');

    return content.split('\n').filter(Boolean);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return [];

    throw error;
  }
};

const readDepartmentTree = async (
  request: APIRequestContext,
  headers: { Authorization: string },
) => {
  const response = await request.get('/api/department', { headers });
  const result: API.Result<API.Department[]> = await response.json();
  if (!response.ok() || !result.success) throw new Error('查询测试部门失败');

  return result.data;
};

export const getDepartmentTree = async (page: Page) =>
  readDepartmentTree(page.request, await getAuthorization(page));

const flattenDepartments = (nodes: API.Department[]): API.Department[] =>
  nodes.flatMap((node) => [...flattenDepartments(node.children ?? []), node]);

export const getDepartment = async (page: Page, name: string) => {
  const tree = await getDepartmentTree(page);
  const department = flattenDepartments(tree).find((node) => node.name === name);

  if (!department) throw new Error(`未找到测试部门：${name}`);

  return department;
};

export const createDepartment = async (page: Page, data: API.DepartmentSetParams) => {
  await registerDepartment(data.name);

  const headers = await getAuthorization(page);
  const response = await page.request.post('/api/department', { headers, data });
  const result: API.Result<boolean> = await response.json();

  if (!response.ok() || !result.success || !result.data) {
    throw new Error(`创建测试部门失败：${data.name}`);
  }

  return getDepartment(page, data.name);
};

export const clearDepartments = async (request: APIRequestContext, token: string) => {
  const names = new Set(await getDepartmentNames());
  if (!names.size) return;
  const headers = { Authorization: `Bearer ${token}` };
  const tree = await readDepartmentTree(request, headers);

  for (const department of flattenDepartments(tree)) {
    if (!names.has(department.name)) continue;
    const deleteResponse = await request.delete(`/api/department/${department.uuid}`, { headers });
    const deleteResult: API.Result<boolean> = await deleteResponse.json();

    if (!deleteResponse.ok() || !deleteResult.success || !deleteResult.data) {
      throw new Error(`清理测试部门失败：${department.name}`);
    }
  }

  await rm(DEPARTMENT_FILE, { force: true });
};
