import { style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

// Стили для вертикального макета (редактор сверху, сцена снизу)
export const verticalLayoutContainer = style({
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  width: '100%',
  overflow: 'hidden',
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
});

// Стили для горизонтальных вкладок файлов (как в VS Code)
export const tabsContainer = style({
  display: 'flex',
  flexDirection: 'row',
  backgroundColor: vars.colors.tabBackground,
  borderBottom: `1px solid ${vars.colors.tabActiveBorder}`,
  overflow: 'auto',
});

// Стили для контейнера редактора
export const editorContainer = style({
  flex: '1 0 50%',
  overflow: 'hidden',
  borderBottom: `1px solid ${vars.colors.tabActiveBorder}`,
});

// Стили для контейнера сцены
export const sceneContainer = style({
  flex: '1 0 50%',
  overflow: 'hidden',
  backgroundColor: vars.colors.background,
});

// Стили для разделителя (резайзера) между редактором и сценой
export const resizer = style({
  height: '6px',
  backgroundColor: vars.colors.tabBackground,
  cursor: 'row-resize',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
});

// Стили для маркера разделителя
export const resizerMarker = style({
  width: '30px',
  height: '2px',
  backgroundColor: vars.colors.tabActiveBorder,
});
