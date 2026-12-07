import { create } from 'zustand';
import usePage from './usePage';

interface Store {
  open: boolean;
  data?: API.Permission;
  onCreateShow: () => void;
  onModifyShow: (permission: API.Permission) => void;
  onClose: () => void;
}

export default create<Store>((set) => {
  const open = false;
  const data = undefined;

  const onCreateShow = () => {
    set({ open: true, data: undefined });
  };

  const onModifyShow = (permission: API.Permission) => {
    set({ open: true, data: permission });
  };

  const onClose = () => {
    set({ open: false, data: undefined });
  };

  usePage.subscribe(({ ready }) => {
    if (!ready) onClose();
  });

  return {
    open,
    data,
    onCreateShow,
    onModifyShow,
    onClose,
  };
});
