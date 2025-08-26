import { style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

// Стили для горизонтального макета (редактор слева, сцена справа)
export const horizontalLayoutContainer = style({
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  width: '100%',
  overflow: 'hidden',
  margin: 0,
  padding: 0,
});

// Стили для горизонтальных вкладок файлов (как в VS Code)
export const tabsContainer = style({
  display: 'flex',
  flexDirection: 'row',
  backgroundColor: vars.colors.tabBackground,
  borderBottom: `1px solid ${vars.colors.tabActiveBorder}`,
  overflow: 'auto',
  height: '30px',
  minHeight: '30px',
  margin: 0,
  padding: 0,
});

// Стили для основного контейнера (содержит редактор и сцену)
export const mainContainer = style({
  display: 'flex',
  flexDirection: 'row',
  flex: 1,
  overflow: 'hidden',
});

// Стили для контейнера редактора
export const editorContainer = style({
  flex: '1 0 50%',
  overflow: 'hidden',
  borderRight: `1px solid ${vars.colors.tabActiveBorder}`,
  height: '100%',
});

// Стили для контейнера сцены
export const sceneContainer = style({
  flex: '1 0 50%',
  overflow: 'hidden',
  backgroundColor: vars.colors.background,
  height: '100%',
});

// Стили для вертикального разделителя между редактором и сценой
export const resizer = style({
  width: '6px',
  backgroundColor: vars.colors.tabBackground,
  cursor: 'col-resize',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
});

// Стили для маркера разделителя
export const resizerMarker = style({
  height: '30px',
  width: '2px',
  backgroundColor: vars.colors.tabActiveBorder,
});
