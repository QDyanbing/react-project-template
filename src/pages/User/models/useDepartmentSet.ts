import { create } from 'zustand';
import usePage from './usePage';

interface Store {
  open: boolean;
  data?: API.Department;
  parentUuid?: string;
  onCreateShow: (parentUuid?: string) => void;
  onModifyShow: (department: API.Department) => void;
  onClose: () => void;
}

export default create<Store>((set) => {
  const open = false;
  const data = undefined;
  const parentUuid = undefined;

  const onCreateShow = (parentUuid?: string) => {
    set({ open: true, data: undefined, parentUuid });
  };

  const onModifyShow = (department: API.Department) => {
    set({ open: true, data: department, parentUuid: undefined });
  };

  const onClose = () => {
    set({ open: false, data: undefined, parentUuid: undefined });
  };

  usePage.subscribe(({ ready }) => {
    if (!ready) onClose();
  });

  return {
    open,
    data,
    parentUuid,
    onCreateShow,
    onModifyShow,
    onClose,
  };
});
