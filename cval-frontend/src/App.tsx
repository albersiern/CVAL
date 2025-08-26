import { useState, useEffect } from 'react'
import { Editor } from './components/Editor/Editor'
import { EditorTabs } from './components/Editor/EditorTabs'
import './App.css'

// Импортируем глобальные стили
import './styles/global.css'
import './styles/tabs.css'
import './styles/layout.css'

// Используем REST API вместо Tauri API

// Интерфейс для файла CVAL
interface CvalFile {
  id: number;
  name: string;
  content: string;
  save_path?: string;
  created_at: string;
  updated_at: string;
}

// Интерфейс для нового файла CVAL
interface NewCvalFile {
  name: string;
  content: string;
  save_path?: string;
}

// Интерфейс для обновления файла CVAL
interface UpdateCvalFile {
  id: number;
  content: string;
}

// API для работы с файлами
const API_URL = 'http://localhost:8000/api';

const api = {
  // Получение списка файлов
  listCvalFiles: async (): Promise<CvalFile[]> => {
    try {
      // Используем REST API вместо Tauri команд
      const response = await fetch(`${API_URL}/cval-files`);
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const files = await response.json();
      console.log('Получены файлы из SQLite:', files);
      return files || [];
    } catch (error) {
      console.error('Ошибка при получении списка файлов:', error);
      return [];
    }
  },
  
  // Получение файла по имени
  getCvalFile: async (name: string): Promise<CvalFile | null> => {
    try {
      // Используем REST API вместо Tauri команд
      const response = await fetch(`${API_URL}/cval-files/${encodeURIComponent(name)}`);
      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const file = await response.json();
      console.log(`Получен файл ${name} из SQLite:`, file);
      return file;
    } catch (error) {
      console.error(`Ошибка при получении файла ${name}:`, error);
      return null;
    }
  },
  
  // Сохранение файла (устаревший метод, используйте createCvalFile или updateCvalFile)
  saveCvalFile: async (name: string, content: string): Promise<CvalFile> => {
    try {
      // Проверяем, существует ли файл
      const existingFile = await api.getCvalFile(name);
      
      if (existingFile) {
        // Если файл существует, обновляем его
        return await api.updateCvalFile({
          id: existingFile.id,
          content: content
        });
      } else {
        // Если файл не существует, создаем новый
        return await api.createCvalFile({
          name: name,
          content: content
        });
      }
    } catch (error) {
      console.error(`Ошибка при сохранении файла ${name}:`, error);
      throw error;
    }
  },
  
  // Удаление файла
  deleteCvalFile: async (name: string): Promise<boolean> => {
    try {
      // Используем REST API вместо Tauri команд
      const response = await fetch(`${API_URL}/cval-files/${encodeURIComponent(name)}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log(`Файл ${name} успешно удален из SQLite:`, result);
      return true;
    } catch (error) {
      console.error(`Ошибка при удалении файла ${name}:`, error);
      return false;
    }
  },
  
  // Создание нового файла
  createCvalFile: async (file: NewCvalFile): Promise<CvalFile> => {
    try {
      // Используем REST API вместо Tauri команд
      const response = await fetch(`${API_URL}/cval-files`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(file),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log(`Файл ${file.name} успешно создан в SQLite:`, result);
      return result;
    } catch (error) {
      console.error(`Ошибка при создании файла ${file.name}:`, error);
      throw error;
    }
  },
  
  // Обновление файла
  updateCvalFile: async (file: UpdateCvalFile): Promise<CvalFile> => {
    try {
      // Сначала получаем имя файла по ID
      const files = await api.listCvalFiles();
      const existingFile = files.find(f => f.id === file.id);
      
      if (!existingFile) {
        throw new Error(`Файл с ID ${file.id} не найден`);
      }
      
      // Используем REST API вместо Tauri команд
      const response = await fetch(`${API_URL}/cval-files/${encodeURIComponent(existingFile.name)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: existingFile.name,
          content: file.content
        }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log(`Файл с ID ${file.id} успешно обновлен в SQLite:`, result);
      return result;
    } catch (error) {
      console.error(`Ошибка при обновлении файла с ID ${file.id}:`, error);
      throw error;
    }
  },
};

// Интерфейс для вкладки с файлом
interface FileTab {
  id: string;
  name: string;
  content: string;
  isModified: boolean;
}

function App() {
  // Состояние для файлов
  const [, setFiles] = useState<CvalFile[]>([])
  
  // Состояние для вкладок
  const [tabs, setTabs] = useState<FileTab[]>([])
  const [activeTabId, setActiveTabId] = useState<string | null>(null)
  
  // Состояние для редактора
  const [cvalCode, setCvalCode] = useState<string>('')
  const [fileName, setFileName] = useState<string>('scene')
  const [saveStatus, setSaveStatus] = useState<string>('')
  
  // Отображение статуса сохранения
  useEffect(() => {
    if (saveStatus) {
      const timer = setTimeout(() => {
        setSaveStatus('')
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [saveStatus])

  // Состояние для макета удалено, теперь всегда используется горизонтальный макет
  
  // Загружаем список файлов при монтировании компонента
  useEffect(() => {
    // Загружаем список файлов и создаем вкладки
    loadFilesList()
    
    // Загружаем последний файл, если есть
    const lastOpenedFile = localStorage.getItem('lastOpenedFile')
    if (lastOpenedFile) {
      loadFile(lastOpenedFile)
    }
  }, [])

  // Загрузка списка сохраненных файлов и создание вкладок
  const loadFilesList = async () => {
    try {
      // Получаем список файлов из API
      const filesList = await api.listCvalFiles();
      console.log('Загруженные файлы из SQLite:', filesList);
      setFiles(filesList);
      
      // Очищаем текущие вкладки, чтобы избежать дублирования
      setTabs([]);
      setActiveTabId(null);
      
      // Создаем вкладки для каждого файла из SQLite
      if (filesList && filesList.length > 0) {
        const newTabs: FileTab[] = filesList.map(file => ({
          id: `tab-${file.id}`,
          name: file.name,
          content: file.content,
          isModified: false
        }));
        
        // Устанавливаем все вкладки сразу
        setTabs(newTabs);
        
        // Активируем первую вкладку
        if (newTabs.length > 0) {
          setActiveTabId(newTabs[0].id);
          // Обновляем код в редакторе
          setCvalCode(newTabs[0].content);
          // Устанавливаем имя файла
          setFileName(newTabs[0].name);
        }
      }
    } catch (error) {
      console.error('Ошибка при загрузке списка файлов из SQLite:', error);
    }
  };

  // Функции для работы с вкладками
  const addTab = (name: string, content: string) => {
    // Проверяем, нет ли уже такой вкладки
    const existingTab = tabs.find(tab => tab.name === name);
    if (existingTab) {
      // Если вкладка с таким именем уже есть, переключаемся на неё
      switchToTab(existingTab.id);
      return;
    }
    
    // Убедимся, что имя файла не пустое
    const displayName = name || 'Новый файл';
    console.log('Создание вкладки:', displayName);
    
    // Создаем новую вкладку
    const newTabId = `tab-${Date.now()}`;
    const newTab: FileTab = {
      id: newTabId,
      name: displayName,
      content,
      isModified: false,
    };
    
    setTabs(prev => [...prev, newTab]);
    switchToTab(newTabId);
  };

  const closeTab = (tabId: string) => {
    // Проверяем, есть ли несохранённые изменения
    const tab = tabs.find(t => t.id === tabId)
    if (tab?.isModified) {
      // Здесь можно добавить диалог подтверждения
      if (!window.confirm(`Файл ${tab.name} содержит несохранённые изменения. Закрыть вкладку?`)) {
        return
      }
    }
    
    // Удаляем вкладку
    setTabs(prevTabs => prevTabs.filter(tab => tab.id !== tabId))
    
    // Если закрыли активную вкладку, переключаемся на другую
    if (activeTabId === tabId) {
      const remainingTabs = tabs.filter(tab => tab.id !== tabId)
      if (remainingTabs.length > 0) {
        setActiveTabId(remainingTabs[remainingTabs.length - 1].id)
        setCvalCode(remainingTabs[remainingTabs.length - 1].content)
        setFileName(remainingTabs[remainingTabs.length - 1].name)
      } else {
        setActiveTabId(null)
        setCvalCode('')
        setFileName('scene')
      }
    }
  }
  
  const updateTabContent = (tabId: string, content: string) => {
    setTabs(prevTabs => 
      prevTabs.map(tab => 
        tab.id === tabId 
          ? { ...tab, content, isModified: true } 
          : tab
      )
    )
    
    if (activeTabId === tabId) {
      setCvalCode(content)
    }
  }
  
  const switchToTab = (tabId: string) => {
    const tab = tabs.find(t => t.id === tabId)
    if (tab) {
      setActiveTabId(tabId)
      setCvalCode(tab.content)
      setFileName(tab.name)
    }
  }

  // Загрузка содержимого файла и создание вкладки
  const loadFile = async (name: string) => {
    try {
      // Используем REST API вместо Tauri API
      const file = await api.getCvalFile(name)
      
      if (!file) {
        setSaveStatus(`Ошибка: файл ${name} не найден`)
        return
      }
      
      // Проверяем, есть ли уже вкладка с этим файлом
      const existingTab = tabs.find(tab => tab.name === name)
      
      if (existingTab) {
        // Если вкладка существует, переключаемся на неё
        switchToTab(existingTab.id)
      } else {
        // Иначе создаём новую вкладку
        addTab(name, file.content)
      }
      
      // Обновляем состояние редактора
      setCvalCode(file.content)
      setFileName(name.replace(/\.cval$/, '')) // Убираем расширение .cval из имени
    } catch (error) {
      console.error(`Ошибка при загрузке файла ${name}:`, error)
      setSaveStatus(`Ошибка при загрузке файла ${name}: ${error}`)
    }
  }

  // Получение статичной папки для сохранения файлов
  const getStaticSavePath = (): string => {
    // Используем папку Files в корне проекта
    return './Files';
  };

  // Создание нового файла
  const handleNew = async () => {
    try {
      // Используем имя файла из поля ввода или генерируем новое, если не указано
      if (!fileName || fileName.trim() === '') {
        setSaveStatus('Введите имя файла');
        return;
      }
      
      // Нормализуем имя файла
      let baseName = fileName.replace(/[\/:\*?"<>|]/g, '');
      if (baseName.toLowerCase().endsWith('.cval')) {
        baseName = baseName.slice(0, -5);
      }
      
      const fileNameWithExt = `${baseName}.cval`;
      const emptyCode = ''; // Создаем пустой файл без шаблона
      
      // Создаем файл в базе данных через REST API
      const staticPath = getStaticSavePath();
      const newFile = await api.createCvalFile({
        name: fileNameWithExt,
        content: emptyCode,
        save_path: staticPath
      });
      
      console.log('Создан новый файл:', newFile);
      
      // Создаем новую вкладку
      addTab(fileNameWithExt, emptyCode)
      setFileName(baseName)
      setCvalCode(emptyCode)
      setSaveStatus(`Файл ${fileNameWithExt} успешно создан в директории ${staticPath}`)
      
      // Обновляем список файлов
      await loadFilesList();
    } catch (error) {
      console.error('Ошибка при создании нового файла:', error);
      setSaveStatus(`Ошибка при создании нового файла: ${error}`);
    }
  }
  
  // Сохранение файла
  const handleSave = async () => {
    try {
      if (!fileName) {
        setSaveStatus('Введите имя файла');
        return;
      }

      // Удаляем все недопустимые символы из имени файла
      let baseName = fileName.replace(/[\/:*?"<>|]/g, '');
      
      // Удаляем расширение .cval если оно есть
      if (baseName.toLowerCase().endsWith('.cval')) {
        baseName = baseName.slice(0, -5);
      }
      
      console.log(`Сохраняем файл ${baseName} с содержимым:`, cvalCode)
      
      // Формируем имя файла с расширением
      const fileNameWithExt = `${baseName}.cval`;
      
      // Используем статичную папку для сохранения
      const staticPath = getStaticSavePath();
      
      // Проверяем, существует ли файл с таким именем
      let isUpdate = false;
      
      try {
        // Пробуем получить файл, если он существует
        await api.getCvalFile(fileNameWithExt);
        isUpdate = true;
      } catch (e) {
        // Файл не существует, создаем новый
        isUpdate = false;
      }
      
      if (isUpdate) {
        // Обновляем существующий файл
        const file = await api.getCvalFile(fileNameWithExt);
        if (file) {
          await api.updateCvalFile({
            id: file.id,
            content: cvalCode
          });
          setSaveStatus(`Файл ${fileNameWithExt} успешно обновлен`);
        } else {
          throw new Error(`Файл ${fileNameWithExt} не найден для обновления`);
        }
      } else {
        // Создаем новый файл с указанием статичной папки
        await api.createCvalFile({
          name: fileNameWithExt,
          content: cvalCode,
          save_path: staticPath
        });
        
        setSaveStatus(`Файл ${fileNameWithExt} успешно создан в директории ${staticPath}`);
      }
      
      // Обновляем состояние вкладки, если она существует
      if (activeTabId) {
        setTabs(prevTabs => 
          prevTabs.map(tab => 
            tab.id === activeTabId 
              ? { ...tab, name: fileNameWithExt, content: cvalCode, isModified: false } 
              : tab
          )
        );
      } else if (cvalCode.trim() !== '') {
        // Если нет активной вкладки, но есть код - создаем новую вкладку
        addTab(fileNameWithExt, cvalCode);
      }
      
      // Обновляем имя файла
      setFileName(fileNameWithExt);
      
      await loadFilesList(); // Обновляем список файлов после сохранения
    } catch (error) {
      console.error('Ошибка при сохранении файла:', error)
      setSaveStatus(`Ошибка при сохранении файла: ${error}`)
    }
  }
  
  // Удаление файла
  const handleDelete = async (name: string) => {
    try {
      // Добавляем расширение .cval, если его нет
      const fileNameWithExt = name.endsWith('.cval') ? name : `${name}.cval`;
      
      console.log(`Удаляем файл ${fileNameWithExt}`)
      // Используем REST API вместо Tauri API
      const deleted = await api.deleteCvalFile(fileNameWithExt)
      
      if (deleted) {
        setSaveStatus(`Файл ${fileNameWithExt} успешно удален`)
        
        // Закрываем вкладку с удаленным файлом, если она открыта
        const tabToClose = tabs.find(tab => tab.name === fileNameWithExt)
        if (tabToClose) {
          closeTab(tabToClose.id)
        }
        
        // Обновляем список файлов
        await loadFilesList()
      }
    } catch (error) {
      console.error(`Ошибка при удалении файла ${name}:`, error)
      setSaveStatus(`Ошибка при удалении файла ${name}: ${error}`)
    }
  }

  // Обработчик изменения кода в редакторе
  const handleCodeChange = (newCode: string) => {
    setCvalCode(newCode);
    
    // Обновляем содержимое активной вкладки
    if (activeTabId) {
      updateTabContent(activeTabId, newCode);
    }
  };
  
  return (
    <div className="cval-container">
      <div className="cval-header">
        <h1>CVAL Editor</h1>
        <div className="cval-actions">
          <button onClick={handleSave}>Сохранить</button>
          <button onClick={handleNew}>Новый</button>
          <input 
            type="text" 
            value={fileName} 
            onChange={(e) => setFileName(e.target.value)} 
            placeholder="Имя файла (без .cval)" 
          />
        </div>
        {saveStatus && <div className="save-status">{saveStatus}</div>}
      </div>

      <div className="main-content">
        {/* Система вкладок и редактор */}
        <div className="cval-editor-container" style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          height: 'calc(100vh - 60px)', 
          overflow: 'hidden', 
          position: 'relative',
          margin: 0,
          padding: 0
        }}>
          {/* Вкладки */}
          <div className="editor-tabs" style={{ 
            flex: '0 0 30px', 
            margin: 0, 
            padding: 0 
          }}>
            <EditorTabs 
              files={tabs.map(tab => ({
                id: parseInt(tab.id.replace('tab-', '')) || Number(tab.id),
                name: tab.name || 'Новый файл', // Добавляем имя по умолчанию, если оно отсутствует
                content: tab.content,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              }))}
              activeFileId={activeTabId ? (parseInt(activeTabId.replace('tab-', '')) || Number(activeTabId)) : null}
              onTabClick={(fileId) => {
                console.log('Клик по вкладке с ID:', fileId);
                const tabId = `tab-${fileId}`;
                
                // Просто переключаемся на выбранную вкладку
                switchToTab(tabId);
              }}
              onTabClose={(fileId) => {
                // Находим вкладку по ID
                const tabId = `tab-${fileId}`;
                const tab = tabs.find(t => t.id === tabId);
                if (tab) {
                  // Если это сохраненный файл, спрашиваем про удаление
                  if (tab.name && tab.name.endsWith('.cval')) {
                    if (window.confirm(`Удалить файл ${tab.name} с диска?`)) {
                      handleDelete(tab.name);
                    } else {
                      // Просто закрываем вкладку без удаления файла
                      closeTab(tabId);
                    }
                  } else {
                    // Просто закрываем вкладку
                    closeTab(tabId);
                  }
                }
              }}
            />
          </div>
          
          {/* Содержимое редактора */}
          <div className="full-editor-container" style={{ 
            flex: '1 1 auto', 
            position: 'relative', 
            height: 'calc(100% - 30px)', 
            margin: 0, 
            padding: 0,
            overflow: 'auto'
          }}>
            <Editor 
              initialCode={cvalCode} 
              onChange={handleCodeChange} 
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
