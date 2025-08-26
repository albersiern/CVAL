import { CvalParser } from './parser';
import { CvalInterpreter } from './interpreter';
import type { ParseResult } from './types';
import * as THREE from 'three';

/**
 * Главный класс для интерпретации CVAL кода
 */
export class CvalEngine {
  private parser: CvalParser;
  private interpreter: CvalInterpreter;
  private scene: THREE.Scene | null;
  private lastParseResult: ParseResult | null;
  private animationTime: number;

  constructor() {
    this.parser = new CvalParser();
    this.interpreter = new CvalInterpreter();
    this.scene = null;
    this.lastParseResult = null;
    this.animationTime = 0;
  }

  /**
   * Интерпретирует код CVAL и возвращает сцену Three.js
   * @param code Код CVAL
   * @returns Результат интерпретации с сценой и ошибками
   */
  interpret(code: string): { scene: THREE.Scene | null, errors: any[] } {
    // Парсим код CVAL
    this.lastParseResult = this.parser.parse(code);
    
    // Если есть ошибки парсинга, возвращаем их
    if (this.lastParseResult.errors.length > 0) {
      console.error('Ошибки парсинга:', this.lastParseResult.errors);
    }
    
    try {
      // Интерпретируем AST
      if (this.lastParseResult.ast) {
        console.log('Интерпретируем AST:', this.lastParseResult.ast);
        this.scene = this.interpreter.interpret(this.lastParseResult.ast);
        
        if (this.scene) {
          console.log('Сцена создана успешно:', this.scene);
        } else {
          console.error('Сцена не создана интерпретатором');
        }
      } else {
        console.error('AST не создан, создаем пустую сцену');
        // Создаем пустую сцену
        this.scene = new THREE.Scene();
        // Добавляем сетку и оси для ориентации
        this.scene.add(new THREE.GridHelper(10, 10));
        this.scene.add(new THREE.AxesHelper(5));
      }
    } catch (error) {
      console.error('Ошибка при интерпретации:', error);
      // Создаем пустую сцену с осями и сеткой при ошибке
      this.scene = new THREE.Scene();
      this.scene.add(new THREE.GridHelper(10, 10));
      this.scene.add(new THREE.AxesHelper(5));
    }
    
    return {
      scene: this.scene,
      errors: this.lastParseResult.errors
    };
  }

  /**
   * Обновляет анимации сцены
   * @param deltaTime Время в секундах с последнего обновления
   */
  update(deltaTime: number): void {
    this.animationTime += deltaTime;
    
    if (this.interpreter) {
      this.interpreter.updateAnimations(this.animationTime);
    }
  }

  /**
   * Возвращает текущую сцену
   */
  getScene(): THREE.Scene | null {
    return this.scene;
  }

  /**
   * Возвращает результат последнего парсинга
   */
  getLastParseResult(): ParseResult | null {
    return this.lastParseResult;
  }
}

// Экспортируем все необходимые классы и типы
export * from './types';
export * from './parser';
export * from './interpreter';
