import { getDepartment } from '@/services/department';
import { create } from 'zustand';
import usePage from './usePage';

interface Store {
  loading: boolean;
  data: API.Department[];
  onRefresh: () => void;
}

export default create<Store>((set) => {
  const loading = false;
  const data: API.Department[] = [];

  const getData = async () => {
    if (!usePage.getState().ready) return;

    try {
      set({ loading: true });
      const result = await getDepartment();
      if (!result || !usePage.getState().ready) return;

      set({ data: result.data });
    } finally {
      if (usePage.getState().ready) set({ loading: false });
    }
  };

  usePage.subscribe(({ ready }, previous) => {
    if (ready === previous.ready) return;
    if (ready) {
      getData();
    } else {
      set({ loading: false, data: [] });
    }
  });

  return {
    loading,
    data,
    onRefresh: getData,
  };
});
