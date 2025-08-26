import { style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

// Стили для вкладок
export const tabsWrapper = style({
  display: 'flex',
  alignItems: 'center',
  height: '40px',
});

export const tab = style({
  padding: `${vars.space.small} ${vars.space.medium}`,
  backgroundColor: vars.colors.tabBackground,
  color: vars.colors.foreground,
  borderRight: `1px solid ${vars.colors.tabActiveBorder}`,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
});

export const activeTab = style({
  backgroundColor: vars.colors.editorBackground,
  borderBottom: `2px solid ${vars.colors.tabActiveBorder}`,
});

// Стили для сцены
export const sceneContainer = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  height: '100%',
  width: '100%',
  backgroundColor: vars.colors.background,
  color: vars.colors.foreground,
});
