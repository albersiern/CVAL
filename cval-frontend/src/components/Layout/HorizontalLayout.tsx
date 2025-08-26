import React, { useState, useRef, useEffect } from 'react';
import { 
  horizontalLayoutContainer, 
  mainContainer,
  editorContainer, 
  sceneContainer,
  resizer,
  resizerMarker
} from './HorizontalLayout.css.ts';

interface HorizontalLayoutProps {
  editor: React.ReactNode;
  scene: React.ReactNode;
}

export const HorizontalLayout: React.FC<HorizontalLayoutProps> = ({ editor, scene }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [editorWidth, setEditorWidth] = useState(50); // Начальная ширина редактора в процентах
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
      const containerWidth = containerRect.width;
      const mouseX = e.clientX - containerRect.left;
      
      // Вычисляем новую ширину редактора в процентах
      let newWidth = (mouseX / containerWidth) * 100;
      
      // Ограничиваем ширину редактора (минимум 20%, максимум 80%)
      newWidth = Math.max(20, Math.min(80, newWidth));
      
      setEditorWidth(newWidth);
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
    <div ref={containerRef} className={horizontalLayoutContainer}>
      {/* Основной контейнер с редактором и сценой */}
      <div className={mainContainer}>
        {/* Контейнер редактора */}
        <div 
          className={editorContainer} 
          style={{ flex: `1 0 ${editorWidth}%` }}
        >
          {editor}
        </div>
        
        {/* Вертикальный разделитель с возможностью изменения размера */}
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
          style={{ flex: `1 0 ${100 - editorWidth}%` }}
        >
          {scene}
        </div>
      </div>
    </div>
  );
};
