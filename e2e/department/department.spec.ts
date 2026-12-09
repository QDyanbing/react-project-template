import { expect, test } from '../fixtures';
import { getPaginationTotal } from '../helpers/pagination';
import { createRole } from '../role/data';
import { createUser } from '../user/data';
import { createDepartment, getDepartment, getDepartments, registerDepartment } from './data';

test.describe('用户管理部门树', () => {
  test('旧部门编辑链接不会打开新增表单', async ({ page }) => {
    await page.goto('/departments/modify');
    await expect(page).toHaveURL('/404');
    await expect(page.getByText('页面不存在', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /保\s*存/ })).toHaveCount(0);
  });

  test('在用户管理内新增、编辑和删除部门', async ({ page }) => {
    const name = `树节点-${Date.now()}`;
    const rootName = `一级-${name}`;
    await registerDepartment(rootName);
    const modifiedName = `${name}-更名`;
    await registerDepartment(name);
    await registerDepartment(modifiedName);
    await page.goto('/users');
    const tree = page.getByRole('complementary', { name: '部门' });
    const dialog = page.getByRole('dialog');
    const node = (departmentName: string) =>
      tree.getByRole('treeitem').filter({ has: page.getByText(departmentName, { exact: true }) });
    await tree.getByText('总部', { exact: true }).click();
    await tree.getByRole('button', { name: '新增一级部门' }).click();
    await dialog.getByLabel('部门名称').fill(rootName);
    await dialog.getByRole('button', { name: /保\s*存/ }).click();
    await expect(node(rootName)).toBeVisible();
    expect((await getDepartments(page)).map(({ name }) => name)).toContain(rootName);
    await tree.getByText(rootName, { exact: true }).hover();
    await node(rootName)
      .getByRole('button', { name: /更多操作/ })
      .hover();
    await page.getByRole('menuitem', { name: '新增子部门' }).click();
    await dialog.getByLabel('部门名称').fill(name);
    await dialog.getByRole('button', { name: /保\s*存/ }).click();
    await expect(node(rootName)).toHaveAttribute('aria-expanded', 'false');
    await node(rootName).locator('.ant-tree-switcher').click();
    await tree.getByText(name, { exact: true }).hover();
    expect((await getDepartment(page, rootName)).children?.map((child) => child.name)).toContain(
      name,
    );
    await node(name)
      .getByRole('button', { name: /更多操作/ })
      .hover();
    await page.getByRole('menuitem', { name: '编辑部门' }).click();
    await expect(dialog.getByLabel('上级部门')).toHaveCount(0);
    await expect(dialog.getByLabel('部门名称')).toHaveValue(name);
    await dialog.getByLabel('部门名称').fill(modifiedName);
    await dialog.getByRole('button', { name: /保\s*存/ }).click();
    await expect(tree.getByText(modifiedName, { exact: true })).toBeVisible();
    expect((await getDepartment(page, rootName)).children?.map((child) => child.name)).toContain(
      modifiedName,
    );
    await tree.getByText(modifiedName, { exact: true }).hover();
    await node(modifiedName)
      .getByRole('button', { name: /更多操作/ })
      .hover();
    await page.getByRole('menuitem', { name: '删除部门' }).click();
    await page.getByRole('button', { name: /确\s*定/ }).click();
    await expect(tree.getByText(modifiedName, { exact: true })).toHaveCount(0);
    await expect(page).toHaveURL('/users');
    await expect(node('总部')).toHaveAttribute('aria-selected', 'true');
    expect((await getDepartment(page, rootName)).children ?? []).toHaveLength(0);
  });

  test('选择父部门包含子部门用户，选择子部门只显示该分支', async ({ page }) => {
    const prefix = `组织筛选-${Date.now()}`;
    const parent = await createDepartment(page, { name: `${prefix}-上级` });
    const child = await createDepartment(page, { name: `${prefix}-下级`, parentUuid: parent.uuid });
    const role = await createRole(page, { name: prefix, permissionCodes: [] });
    const { user: parentUser } = await createUser(page, {
      name: `${prefix}-甲`,
      departmentUuid: parent.uuid,
      roleUuids: [role.uuid],
    });
    const { user: childUser } = await createUser(page, {
      name: `${prefix}-乙`,
      departmentUuid: child.uuid,
      roleUuids: [role.uuid],
    });
    const { user: otherUser } = await createUser(page, {
      name: `${prefix}-丙`,
      roleUuids: [role.uuid],
    });
    await page.goto('/users');
    const search = page.getByPlaceholder('请输入用户账号或姓名');
    await search.fill(prefix);
    await search.press('Enter');
    const tree = page.getByRole('complementary', { name: '部门' });
    await tree.getByText(parent.name, { exact: true }).click();
    await expect(getPaginationTotal(page, 2)).toBeVisible();
    await expect(page.getByRole('cell', { name: parent.name, exact: true })).toBeVisible();
    await expect(
      page.getByRole('cell', { name: `${parent.name} / ${child.name}`, exact: true }),
    ).toBeVisible();
    await expect(page.getByRole('cell', { name: parentUser.account })).toBeVisible();
    await expect(page.getByRole('cell', { name: childUser.account })).toBeVisible();
    await expect(page.getByRole('cell', { name: otherUser.account })).toHaveCount(0);
    const parentNode = tree
      .getByRole('treeitem')
      .filter({ has: page.getByText(parent.name, { exact: true }) });
    await tree.getByText(parent.name, { exact: true }).hover();
    await parentNode.getByRole('button', { name: /更多操作/ }).hover();
    await page.getByRole('menuitem', { name: '删除部门' }).click();
    await page.getByRole('button', { name: /确\s*定/ }).click();
    await expect(page.getByText('请先移出该部门下的子部门')).toBeVisible();
    const cancelDelete = page.getByRole('dialog').getByRole('button', { name: /取\s*消/ });
    await cancelDelete.click();
    await tree.getByText(child.name, { exact: true }).click();
    await expect(getPaginationTotal(page, 1)).toBeVisible();
    await expect(page.getByRole('cell', { name: childUser.account })).toBeVisible();
    const childNode = tree
      .getByRole('treeitem')
      .filter({ has: page.getByText(child.name, { exact: true }) });
    await tree.getByText(child.name, { exact: true }).hover();
    await childNode.getByRole('button', { name: /更多操作/ }).hover();
    await page.getByRole('menuitem', { name: '删除部门' }).click();
    await page.getByRole('button', { name: /确\s*定/ }).click();
    await expect(page.getByText('部门仍被用户使用，无法删除')).toBeVisible();
    await cancelDelete.click();
    await page.getByRole('button', { name: '新增用户' }).click();
    await expect(page).toHaveURL('/users/create');
    await expect(page.getByText('请选择所属部门', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: /取\s*消/ }).click();
    await tree.getByText(child.name, { exact: true }).click();
    await expect(getPaginationTotal(page, 3)).toBeVisible();
    await expect(page.getByRole('cell', { name: otherUser.account })).toBeVisible();
  });
});
