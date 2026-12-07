import { getOptions } from '@/services/permission';
import { create } from 'zustand';
import useDataSet from './useDataSet';

interface Store {
  loading: boolean;
  data: API.Permission[];
}

export default create<Store>((set) => {
  const loading = false;
  const data: API.Permission[] = [];

  const getData = async () => {
    if (!useDataSet.getState().open) return;

    try {
      set({ loading: true });
      const result = await getOptions();
      if (!result || !useDataSet.getState().open) return;

      set({ data: result.data });
    } finally {
      if (useDataSet.getState().open) set({ loading: false });
    }
  };

  useDataSet.subscribe(({ open }) => {
    if (open) {
      getData();
    } else {
      set({ loading: false, data: [] });
    }
  });

  return {
    loading,
    data,
  };
});
