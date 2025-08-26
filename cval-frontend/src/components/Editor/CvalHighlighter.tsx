import React, { useEffect, useState, useRef, useCallback } from 'react';
import hljs from 'highlight.js';
import 'highlight.js/styles/github-dark.css';
import { registerCvalLanguage } from '../../utils/cval-language';
import { editorWrapper, codeEditor, highlightedPreview } from './CvalHighlighter.css.ts';

interface CvalHighlighterProps {
  code: string;
  onChange?: (code: string) => void;
}

export const CvalHighlighter: React.FC<CvalHighlighterProps> = ({ code, onChange }) => {
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [highlightedCode, setHighlightedCode] = useState<string>(code);
  const [highlightedHtml, setHighlightedHtml] = useState<string>('');

  // Регистрируем кастомный язык CVAL при монтировании компонента
  useEffect(() => {
    // Регистрируем язык CVAL в highlight.js
    registerCvalLanguage();
    
    // Обновляем подсветку при первой загрузке
    updateHighlight(code);
    
    return () => {
      // Очистка при размонтировании
    };
  }, [code]);

  // Функция для обновления подсветки синтаксиса
  const updateHighlight = useCallback((code: string) => {
    try {
      // Подсвечиваем код с помощью highlight.js
      const highlighted = hljs.highlight(code, { language: 'cval' }).value;
      setHighlightedHtml(highlighted);
    } catch (error) {
      console.error('Ошибка при подсветке кода:', error);
      // Если произошла ошибка, просто отображаем код без подсветки
      setHighlightedHtml(code);
    }
  }, []);

  // Обновляем содержимое редактора при изменении кода извне
  useEffect(() => {
    setHighlightedCode(code);
    updateHighlight(code);
  }, [code, updateHighlight]);

  // Обработчик изменений в редакторе
  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newCode = e.target.value;
    setHighlightedCode(newCode);
    updateHighlight(newCode);
    if (onChange) {
      onChange(newCode);
    }
  }, [onChange, updateHighlight]);

  // Синхронизация скролла между редактором и превью
  const handleScroll = useCallback(() => {
    if (editorRef.current && previewRef.current) {
      previewRef.current.scrollTop = editorRef.current.scrollTop;
      previewRef.current.scrollLeft = editorRef.current.scrollLeft;
    }
  }, []);

  return (
    <div className={editorWrapper}>
      <textarea
        ref={editorRef}
        value={highlightedCode}
        onChange={handleChange}
        onScroll={handleScroll}
        className={codeEditor}
        spellCheck={false}
        placeholder="Введите ваш CVAL код здесь..."
      />
      <div 
        ref={previewRef}
        className={highlightedPreview}
        dangerouslySetInnerHTML={{ __html: highlightedHtml }}
      />
    </div>
  );
};
