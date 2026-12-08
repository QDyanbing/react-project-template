declare namespace API {
  interface DepartmentSetParams {
    name: string;
    parentUuid?: string;
  }

  interface Department {
    uuid: string;
    name: string;
    children?: Department[];
  }
}
