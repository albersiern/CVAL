import React, { useState, useRef, useEffect } from 'react';
import { 
  verticalLayoutContainer, 
  tabsContainer, 
  editorContainer, 
  sceneContainer,
  resizer,
  resizerMarker
} from './VerticalLayout.css.ts';

interface VerticalLayoutProps {
  tabs: React.ReactNode;
  editor: React.ReactNode;
  scene: React.ReactNode;
}

export const VerticalLayout: React.FC<VerticalLayoutProps> = ({ tabs, editor, scene }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [editorHeight, setEditorHeight] = useState(50); // Начальная высота редактора в процентах
  const containerRef = useRef<HTMLDivElement>(null);
  const resizerRef = useRef<HTMLDivElement>(null);

  // Обработчик начала перетаскивания
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  // Обработчик перетаскивания
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;
      
      const containerRect = containerRef.current.getBoundingClientRect();
      const containerHeight = containerRect.height;
      const mouseY = e.clientY - containerRect.top;
      
      // Вычисляем новую высоту редактора в процентах
      let newHeight = (mouseY / containerHeight) * 100;
      
      // Ограничиваем высоту редактора (минимум 20%, максимум 80%)
      newHeight = Math.max(20, Math.min(80, newHeight));
      
      setEditorHeight(newHeight);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div ref={containerRef} className={verticalLayoutContainer}>
      {/* Горизонтальные вкладки файлов (как в VS Code) */}
      <div className={tabsContainer}>
        {tabs}
      </div>
      
      {/* Контейнер редактора */}
      <div 
        className={editorContainer} 
        style={{ flex: `1 0 ${editorHeight}%` }}
      >
        {editor}
      </div>
      
      {/* Разделитель с возможностью изменения размера */}
      <div 
        ref={resizerRef}
        className={resizer}
        onMouseDown={handleMouseDown}
      >
        <div className={resizerMarker} />
      </div>
      
      {/* Контейнер сцены */}
      <div 
        className={sceneContainer}
        style={{ flex: `1 0 ${100 - editorHeight}%` }}
      >
        {scene}
      </div>
    </div>
  );
};
