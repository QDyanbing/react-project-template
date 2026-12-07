export const hasPermission = (permissions: API.Permission[], requiredPermissions: string[]) => {
  const permissionCodes = permissions.map(({ code }) => code);

  return requiredPermissions.every((permission) => permissionCodes.includes(permission));
};
