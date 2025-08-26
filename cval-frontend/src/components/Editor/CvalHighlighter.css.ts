import { style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

// Стили для редактора с подсветкой синтаксиса
export const editorWrapper = style({
  position: 'relative',
  height: '100%',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
});

export const codeEditor = style({
  width: '100%',
  height: '100%',
  padding: vars.space.large,
  backgroundColor: vars.colors.editorBackground,
  color: vars.colors.editorForeground,
  fontFamily: vars.fonts.code,
  fontSize: '14px',
  lineHeight: '1.5',
  border: 'none',
  outline: 'none',
  resize: 'none',
  tabSize: 2,
  whiteSpace: 'pre',
  overflowWrap: 'normal',
  overflowX: 'auto',
  boxSizing: 'border-box',
});

export const highlightedPreview = style({
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  padding: vars.space.large,
  margin: 0,
  backgroundColor: 'transparent',
  fontFamily: vars.fonts.code,
  fontSize: '14px',
  lineHeight: '1.5',
  pointerEvents: 'none',
  overflow: 'hidden',
  whiteSpace: 'pre',
  boxSizing: 'border-box',
});
