import React from 'react';
// import * as styles from '../../styles/editor.css';

// Определяем интерфейс CvalFile локально, пока не создан файл типов
interface CvalFile {
  id: number;
  name: string;
  content: string;
  save_path?: string;
  created_at: string;
  updated_at: string;
}

interface EditorTabsProps {
  files: CvalFile[];
  activeFileId: number | null;
  onTabClick: (fileId: number) => void;
  onTabClose: (fileId: number) => void;
}

export const EditorTabs: React.FC<EditorTabsProps> = ({
  files,
  activeFileId,
  onTabClick,
  onTabClose,
}) => {
  return (
    <div className="editor-tabs" style={{
      display: 'flex',
      backgroundColor: '#1e1e1e',
      borderBottom: '1px solid #333',
      overflow: 'auto',
      whiteSpace: 'nowrap',
      height: '35px',
      alignItems: 'flex-end',
    }}>
      {files.map((file) => (
        <div
          key={file.id}
          className={`editor-tab ${file.id === activeFileId ? 'active' : ''}`}
          onClick={() => onTabClick(file.id)}
          style={{
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            borderRight: '1px solid #333',
            borderTop: file.id === activeFileId ? '1px solid #0078d7' : '1px solid transparent',
            borderBottom: file.id === activeFileId ? '1px solid #252526' : '1px solid #333',
            backgroundColor: file.id === activeFileId ? '#252526' : '#1e1e1e',
            color: file.id === activeFileId ? '#fff' : '#ccc',
            position: 'relative',
            height: '32px',
            fontSize: '13px',
            boxSizing: 'border-box',
            marginRight: '1px',
          }}
        >
          <span style={{ marginRight: '8px', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {file.name}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onTabClose(file.id);
            }}
            style={{
              background: 'none',
              border: 'none',
              color: '#999',
              cursor: 'pointer',
              fontSize: '14px',
              padding: '0 4px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '16px',
              height: '16px',
              opacity: '0.7',
            }}
            onMouseOver={(e) => (e.currentTarget.style.opacity = '1')}
            onMouseOut={(e) => (e.currentTarget.style.opacity = '0.7')}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};
