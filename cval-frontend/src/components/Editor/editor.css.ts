import { style } from '@vanilla-extract/css';
import { vars } from '../../styles/theme.css';

// Стили для редактора
export const editorContainer = style({
  width: '100%',
  height: '100%',
  backgroundColor: vars.colors.editorBackground,
  color: vars.colors.editorForeground,
  fontFamily: vars.fonts.code,
  fontSize: vars.fontSizes.medium,
  position: 'relative',
  overflow: 'auto',
  display: 'flex',
  flexDirection: 'column',
  margin: 0,
  padding: 0,
  borderRadius: vars.radii.small,
});

export const editorContent = style({
  flex: 1,
  overflow: 'auto',
  padding: vars.space.medium,
});
