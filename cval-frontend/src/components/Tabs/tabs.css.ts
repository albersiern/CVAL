import { style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

// Контейнер для всех вкладок
export const tabsContainer = style({
  display: 'flex',
  backgroundColor: vars.colors.tabBackground,
  height: '40px',
  overflow: 'auto',
  borderBottom: `1px solid #252526`,
  '::-webkit-scrollbar': {
    height: '4px',
  },
});

// Стиль для отдельной вкладки
export const tab = style({
  display: 'flex',
  alignItems: 'center',
  padding: `0 ${vars.space.large}`,
  height: '100%',
  backgroundColor: vars.colors.tabInactiveBackground,
  color: vars.colors.foreground,
  cursor: 'pointer',
  userSelect: 'none',
  position: 'relative',
  borderRight: `1px solid #252526`,
  transition: 'background-color 0.2s',
  ':hover': {
    backgroundColor: vars.colors.tabHoverBackground,
  },
});

// Стиль для активной вкладки
export const activeTab = style({
  backgroundColor: vars.colors.tabActiveBackground,
  color: vars.colors.foreground,
  borderTop: `2px solid ${vars.colors.tabActiveBorder}`,
  ':hover': {
    backgroundColor: vars.colors.tabActiveBackground,
  },
});

// Стиль для имени файла во вкладке
export const tabFileName = style({
  marginRight: vars.space.medium,
  fontSize: vars.fontSizes.medium,
});

// Стиль для кнопки закрытия вкладки
export const closeButton = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '16px',
  height: '16px',
  borderRadius: '50%',
  ':hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
});

// Стиль для индикатора изменений (несохраненных)
export const modifiedIndicator = style({
  display: 'inline-block',
  width: '8px',
  height: '8px',
  borderRadius: '50%',
  backgroundColor: vars.colors.tabActiveBorder,
  marginLeft: vars.space.small,
});

// Стиль для контейнера содержимого вкладок
export const tabContent = style({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: vars.colors.editorBackground,
  overflow: 'hidden',
});
