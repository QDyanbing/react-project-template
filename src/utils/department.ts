export const departmentFormat = (department: API.Department[] = []) =>
  department.map(({ name }) => name).join(' / ') || '--';
