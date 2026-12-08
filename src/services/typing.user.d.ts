declare namespace API {
  interface UserSetParams {
    name: string;
    email?: string;
    phone?: string;
    departmentUuid: string;
    roleUuids: string[];
  }

  interface UserParams {
    keyword?: string;
    departmentUuid?: string;
    status?: 'enabled' | 'disabled';
    pageNum: number;
    pageSize: number;
  }

  interface User {
    userId: string;
    account: string;
    name: string;
    email?: string;
    phone?: string;
    department: Department[];
    roles: Role[];
    status: 'enabled' | 'disabled';
    gmtCreate: string;
  }
}
