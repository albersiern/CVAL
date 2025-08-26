import { style } from '@vanilla-extract/css';
import { vars } from './theme.css';

export const editorContainer = style({
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  backgroundColor: vars.colors.editorBackground,
  borderRadius: vars.radii.medium,
  overflow: 'hidden',
});

export const editorContent = style({
  flex: 1,
  overflow: 'auto',
  padding: 0,
});

export const tabsContainer = style({
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  width: '100%',
});

export const editorControls = style({
  display: 'flex',
  alignItems: 'center',
  padding: vars.space.small,
  borderBottom: vars.borders.thin,
  borderBottomColor: vars.colors.tabBackground,
  backgroundColor: vars.colors.tabBackground,
});

export const filenameInput = style({
  flex: 1,
  padding: vars.space.small,
  marginRight: vars.space.small,
  backgroundColor: vars.colors.background,
  color: vars.colors.foreground,
  border: vars.borders.thin,
  borderColor: vars.colors.tabActiveBorder,
  borderRadius: vars.radii.small,
  outline: 'none',
  fontSize: vars.fontSizes.medium,
  ':focus': {
    borderColor: vars.colors.tabActiveBorder,
  },
});

export const saveButton = style({
  padding: `${vars.space.small} ${vars.space.medium}`,
  backgroundColor: vars.colors.buttonBackground,
  color: vars.colors.buttonForeground,
  border: 'none',
  borderRadius: vars.radii.small,
  cursor: 'pointer',
  fontSize: vars.fontSizes.medium,
  fontWeight: 500,
  ':hover': {
    backgroundColor: vars.colors.buttonHoverBackground,
  },
  ':active': {
    backgroundColor: vars.colors.buttonBackground,
  },
});

export const statusMessage = style({
  padding: vars.space.small,
  margin: `${vars.space.small} 0`,
  backgroundColor: vars.colors.infoColor,
  color: vars.colors.foreground,
  borderRadius: vars.radii.small,
  fontSize: vars.fontSizes.medium,
});

export const errorMessage = style({
  padding: vars.space.small,
  margin: `${vars.space.small} 0`,
  backgroundColor: vars.colors.errorColor,
  color: vars.colors.foreground,
  borderRadius: vars.radii.small,
  fontSize: vars.fontSizes.medium,
});

export const previewContainer = style({
  marginTop: vars.space.medium,
  padding: vars.space.medium,
  backgroundColor: vars.colors.tabBackground,
  borderRadius: vars.radii.medium,
});

export const previewTitle = style({
  margin: 0,
  marginBottom: vars.space.medium,
  fontSize: vars.fontSizes.large,
  fontWeight: 500,
  color: vars.colors.foreground,
});

export const previewContent = style({
  height: '300px',
  backgroundColor: vars.colors.editorBackground,
  borderRadius: vars.radii.small,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: vars.colors.foreground,
});
