import React, { useState, useEffect } from 'react';
import { HorizontalLayout } from '../Layout/HorizontalLayout';
import { editorContainer, editorContent } from './editor.css.ts';
import { sceneContainer } from './EditorTabs.css.ts';
import { CvalHighlighter as SyntaxHighlighter } from './CvalHighlighter';
import { ThreeScene } from '../Scene/ThreeScene';
// Импортируем регистрацию языка CVAL
import '../../utils/cval-language';
import { runButton } from './editor-buttons.css.ts';

interface EditorProps {
  initialCode?: string;
  onChange?: (code: string) => void;
}

// Простой пример CVAL кода с красным кубом
const simpleCubeExample = `scene
  objects
    type cube
      position 0 0 0
      color #ff0000`;

// Удаляем локальный компонент CvalHighlighter, так как теперь используем импортированный SyntaxHighlighter

// Стили для кнопки Run импортируются из editor-buttons.css.ts

export const Editor: React.FC<EditorProps> = ({ initialCode = simpleCubeExample, onChange }) => {
  const [code, setCode] = useState(initialCode);
  const [runningCode, setRunningCode] = useState('');

  // Обновляем код в редакторе при изменении initialCode (при переключении вкладок)
  useEffect(() => {
    setCode(initialCode);
  }, [initialCode]);

  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    if (onChange) {
      onChange(newCode);
    }
  };

  // Вкладки теперь полностью управляются в App.tsx

  // Компонент редактора
  const editorComponent = (
    <div className={editorContainer} style={{ width: '100%', height: '100%' }}>
      <div className={editorContent} style={{ width: '100%', height: '100%' }}>
        <SyntaxHighlighter code={code} onChange={handleCodeChange} />
      </div>
    </div>
  );

  // Обработчик нажатия на кнопку Run
  const handleRunClick = () => {
    setRunningCode(code);
    console.log('Запуск интерпретации кода CVAL:', code);
  };

  // Компонент 3D сцены с Three.js
  const sceneComponent = (
    <div className={sceneContainer} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <button className={runButton} onClick={handleRunClick}>
        Run
      </button>
      <ThreeScene 
        width={window.innerWidth / 2} 
        height={window.innerHeight - 50} 
        code={runningCode} // Передаем код для интерпретации только после нажатия на кнопку Run
      />
    </div>
  );

  return (
    <HorizontalLayout 
      editor={editorComponent}
      scene={sceneComponent}
    />
  );
};
