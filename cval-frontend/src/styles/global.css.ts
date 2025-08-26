import { globalStyle } from '@vanilla-extract/css';
import { vars } from './theme.css';

// Глобальные стили для всего приложения
globalStyle('html, body', {
  margin: 0,
  padding: 0,
  backgroundColor: vars.colors.background,
  color: vars.colors.foreground,
  fontFamily: vars.fonts.body,
  fontSize: vars.fontSizes.medium,
  height: '100%',
  width: '100%',
  overflow: 'hidden',
});

globalStyle('#root', {
  height: '100%',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
});

// Стили для скроллбаров
globalStyle('::-webkit-scrollbar', {
  width: '10px',
  height: '10px',
});

globalStyle('::-webkit-scrollbar-track', {
  background: vars.colors.background,
});

globalStyle('::-webkit-scrollbar-thumb', {
  background: '#555',
  borderRadius: vars.radii.small,
});

globalStyle('::-webkit-scrollbar-thumb:hover', {
  background: '#777',
});

// Сбросы для некоторых элементов
globalStyle('button', {
  border: 'none',
  background: 'none',
  padding: 0,
  margin: 0,
  cursor: 'pointer',
  fontFamily: 'inherit',
  fontSize: 'inherit',
  color: 'inherit',
});

globalStyle('input, textarea', {
  fontFamily: vars.fonts.body,
  fontSize: vars.fontSizes.medium,
  color: vars.colors.foreground,
  background: vars.colors.background,
  border: `${vars.borders.thin} #3c3c3c`,
  borderRadius: vars.radii.small,
  padding: vars.space.medium,
  outline: 'none',
});

globalStyle('input:focus, textarea:focus', {
  borderColor: vars.colors.tabActiveBorder,
});
