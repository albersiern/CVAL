import { createGlobalTheme } from '@vanilla-extract/css';

// Создаем тему в стиле VS Code (темная)
export const vars = createGlobalTheme(':root', {
  colors: {
    // Основные цвета
    background: '#1e1e1e',
    foreground: '#d4d4d4',
    
    // Цвета для вкладок
    tabBackground: '#252526',
    tabActiveBorder: '#007fd4',
    tabActiveBackground: '#1e1e1e',
    tabInactiveBackground: '#2d2d2d',
    tabHoverBackground: '#2a2d2e',
    
    // Цвета для редактора
    editorBackground: '#1e1e1e',
    editorForeground: '#d4d4d4',
    editorLineHighlight: '#2a2d2e',
    editorSelectionBackground: '#264f78',
    
    // Цвета для подсветки синтаксиса CVAL
    keywordColor: '#569cd6',    // scene, params, objects, lights
    propertyColor: '#9cdcfe',   // position, scale, color, etc.
    numberColor: '#b5cea8',     // 0, 1, 2.0, etc.
    stringColor: '#ce9178',     // "text"
    commentColor: '#6a9955',    // комментарии
    functionColor: '#dcdcaa',   // функции
    typeColor: '#4ec9b0',       // типы
    
    // Цвета для UI
    buttonBackground: '#0e639c',
    buttonHoverBackground: '#1177bb',
    buttonForeground: '#ffffff',
    
    // Цвета для статусной строки
    statusBarBackground: '#007acc',
    statusBarForeground: '#ffffff',
    
    // Цвета для ошибок и предупреждений
    errorColor: '#f14c4c',
    warningColor: '#cca700',
    infoColor: '#3794ff',
  },
  
  // Размеры и отступы
  space: {
    small: '4px',
    medium: '8px',
    large: '16px',
    xlarge: '24px',
  },
  
  // Шрифты
  fonts: {
    body: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    code: "'Consolas', 'Courier New', monospace",
  },
  
  // Размеры шрифтов
  fontSizes: {
    small: '12px',
    medium: '14px',
    large: '16px',
    xlarge: '18px',
  },
  
  // Границы
  borders: {
    none: 'none',
    thin: '1px solid',
  },
  
  // Радиусы скругления
  radii: {
    small: '2px',
    medium: '4px',
    large: '8px',
  },
});
