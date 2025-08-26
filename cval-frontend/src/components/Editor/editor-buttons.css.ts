import { style } from '@vanilla-extract/css';

// Стили для кнопки Run
export const runButton = style({
  position: 'absolute',
  top: '10px',
  right: '10px',
  padding: '8px 16px',
  backgroundColor: '#4CAF50',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  fontWeight: 'bold',
  zIndex: 10,
  ':hover': {
    backgroundColor: '#45a049'
  }
});
