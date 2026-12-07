declare namespace API {
  interface PermissionSetParams {
    name: string;
    description?: string;
    parentCode?: string;
  }

  interface PermissionParams {
    keyword?: string;
    pageNum: number;
    pageSize: number;
  }

  interface Permission {
    code: string;
    name: string;
    description?: string;
    parent?: Permission;
    children?: Permission[];
    creator?: User;
    gmtCreate?: string;
    modifier?: User;
    gmtModify?: string;
  }
}
