import type { CSSProperties } from 'react';

type CSSVariables = CSSProperties & Record<`--${string}`, string | number>;

const variables: CSSVariables = {
  '--layout-header-action-bg-opacity': '16%',
  '--layout-header-height': '56px',
  '--layout-sider-collapsed-width': '80px',
  '--layout-sider-width': '220px',
  '--user-department-width': '260px',
  '--search-input-width': '360px',
};

export default variables;
