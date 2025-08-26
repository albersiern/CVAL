/**
 * API для взаимодействия с бэкендом Rocket
 */

// URL бэкенда
const API_URL = 'http://localhost:8000/api';

// Типы данных
export interface CvalFile {
  id: number;
  name: string;
  content: string;
  binary_data: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface NewCvalFile {
  name: string;
  content: string;
  binary_data?: string | null;
  save_path?: string; // Путь для сохранения физического файла
}

export interface UpdateCvalFile {
  name?: string;
  content?: string;
  binary_data?: string | null;
}

// Функции API для работы с .cval файлами
export const api = {
  // Получить список всех .cval файлов
  async listCvalFiles(): Promise<CvalFile[]> {
    try {
      const response = await fetch(`${API_URL}/cval-files`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Ошибка при получении списка файлов:', error);
      throw error;
    }
  },

  // Получить конкретный .cval файл по имени
  async getCvalFile(name: string): Promise<CvalFile> {
    try {
      const response = await fetch(`${API_URL}/cval-files/${encodeURIComponent(name)}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`Ошибка при получении файла ${name}:`, error);
      throw error;
    }
  },

  // Создать новый .cval файл
  async createCvalFile(file: NewCvalFile): Promise<CvalFile> {
    try {
      const response = await fetch(`${API_URL}/cval-files`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(file),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Ошибка при создании файла:', error);
      throw error;
    }
  },

  // Обновить существующий .cval файл
  async updateCvalFile(name: string, updates: UpdateCvalFile): Promise<CvalFile> {
    try {
      const response = await fetch(`${API_URL}/cval-files/${encodeURIComponent(name)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`Ошибка при обновлении файла ${name}:`, error);
      throw error;
    }
  },

  // Удалить .cval файл
  async deleteCvalFile(name: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_URL}/cval-files/${encodeURIComponent(name)}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return true;
    } catch (error) {
      console.error(`Ошибка при удалении файла ${name}:`, error);
      throw error;
    }
  }
};
