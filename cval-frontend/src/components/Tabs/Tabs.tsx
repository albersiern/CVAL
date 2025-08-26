import React from 'react';
import * as styles from './tabs.css';

// Интерфейс для отдельной вкладки
export interface TabItem {
  id: string;
  name: string;
  isModified: boolean;
}

// Пропсы для компонента вкладок
interface TabsProps {
  tabs: TabItem[];
  activeTab: string | null;
  onTabClick: (tabId: string) => void;
  onTabClose: (tabId: string) => void;
}

// Компонент вкладок в стиле VS Code
export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onTabClick, onTabClose }) => {
  return (
    <div className={styles.tabsContainer}>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className={`${styles.tab} ${activeTab === tab.id ? styles.activeTab : ''}`}
          onClick={() => onTabClick(tab.id)}
        >
          <span className={styles.tabFileName}>{tab.name}</span>
          {tab.isModified && <span className={styles.modifiedIndicator} />}
          <button
            className={styles.closeButton}
            onClick={(e) => {
              e.stopPropagation();
              onTabClose(tab.id);
            }}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};

// Компонент для содержимого вкладок
interface TabContentProps {
  children: React.ReactNode;
}

export const TabContent: React.FC<TabContentProps> = ({ children }) => {
  return <div className={styles.tabContent}>{children}</div>;
};
