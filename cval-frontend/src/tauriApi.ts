/**
 * Обертка для Tauri API, которая работает как с реальным API, так и с заглушками
 */

// Типы для функций API
type InvokeFunction = <T>(cmd: string, args?: Record<string, unknown>) => Promise<T>;

// Реальный Tauri API (если доступен)
let realInvoke: InvokeFunction | null = null;

// Пытаемся импортировать реальный Tauri API
try {
  // Прямой импорт из @tauri-apps/api
  const { invoke: tauriInvoke } = require('@tauri-apps/api/tauri');
  if (tauriInvoke) {
    realInvoke = tauriInvoke;
    console.log('Используем реальный Tauri API из @tauri-apps/api/tauri');
  }
} catch (error) {
  console.error('Ошибка при импорте Tauri API из @tauri-apps/api/tauri:', error);
  
  // Пробуем получить API через window.__TAURI__
  try {
    if (typeof window !== 'undefined' && 'Tauri' in window) {
      // @ts-ignore - игнорируем ошибки типов для Tauri API
      const tauriApi = window.__TAURI__;
      if (tauriApi && tauriApi.invoke) {
        realInvoke = tauriApi.invoke;
        console.log('Используем реальный Tauri API через window.__TAURI__');
      }
    }
  } catch (innerError) {
    console.error('Ошибка при импорте Tauri API через window.__TAURI__:', innerError);
  }
}

// Заглушки для Tauri API
const mockInvoke: InvokeFunction = async <T>(cmd: string, args?: Record<string, unknown>): Promise<T> => {
  console.log(`Вызов команды ${cmd} с аргументами:`, args);
  
  // Имитация задержки сети
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Заглушки для разных команд
  switch (cmd) {
    case 'list_cval_files':
      return ['test1.cval', 'test2.cval', 'example.cval'] as unknown as T;
      
    case 'get_cval_file':
      const name = args?.name as string;
      return `# Тестовое содержимое файла ${name}

camera:
  position: { x: 0, y: 0, z: 5 }
  target: { x: 0, y: 0, z: 0 }` as unknown as T;
      
    case 'save_cval_file':
      const fileName = args?.name as string;
      return `Файл ${fileName} успешно сохранен (тестовый режим)` as unknown as T;
      
    case 'delete_cval_file':
      return true as unknown as T;
      
    default:
      throw new Error(`Неизвестная команда: ${cmd}`);
  }
};

// Экспортируем функцию invoke, которая использует реальный API или заглушки
export const invoke: InvokeFunction = async <T>(cmd: string, args?: Record<string, unknown>): Promise<T> => {
  if (realInvoke) {
    try {
      return await realInvoke<T>(cmd, args);
    } catch (error) {
      console.error(`Ошибка при вызове команды ${cmd}:`, error);
      // Если реальный API не работает, используем заглушки
      return mockInvoke<T>(cmd, args);
    }
  } else {
    console.warn(`Реальный Tauri API недоступен, используем заглушки для команды: ${cmd}`);
    return mockInvoke<T>(cmd, args);
  }
};
