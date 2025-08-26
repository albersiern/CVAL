import * as THREE from 'three';
import type { 
  ASTNode, 
  SceneNode, 
  ParametersNode, 
  PositionNode, 
  ScaleNode, 
  DimensionNode, 
  ObjectsNode, 
  TypeNode, 
  ColorNode, 
  ColorComponentNode, 
  ModifiersNode, 
  PulseNode, 
  FrequencyNode, 
  ShaderNode, 
  ShaderTypeNode, 
  ShaderCodeNode, 
  TextureNode, 
  ShadowNode, 
  BorderNode, 
  RadiusNode, 
  LightsNode, 
  InheritNode
} from './types';

/**
 * Интерпретатор CVAL
 * Преобразует AST в объекты Three.js
 */
export class CvalInterpreter {
  private scene: THREE.Scene;
  private objects: Map<string, THREE.Object3D>;
  // Коллекция материалов для повторного использования
  // Используется в applyColor и других методах для кэширования материалов
  private materials: Map<string, THREE.Material>; 
  private animations: Map<string, (time: number) => void>;
  private inheritedProperties: Map<string, any>;

  constructor() {
    this.scene = new THREE.Scene();
    this.objects = new Map();
    this.materials = new Map();
    this.animations = new Map();
    this.inheritedProperties = new Map();
  }

  /**
   * Интерпретирует AST и создает сцену Three.js
   * @param ast Абстрактное синтаксическое дерево
   * @returns Сцена Three.js
   */
  interpret(ast: SceneNode | null): THREE.Scene {
    if (!ast) {
      console.error('AST не определен');
      return this.scene;
    }

    // Очищаем сцену перед интерпретацией
    this.clearScene();

    // Интерпретируем корневой узел сцены
    this.interpretScene(ast);

    return this.scene;
  }

  /**
   * Очищает сцену и сбрасывает все коллекции
   */
  private clearScene(): void {
    // Удаляем все объекты со сцены
    while (this.scene.children.length > 0) {
      const object = this.scene.children[0];
      this.scene.remove(object);
    }

    // Сбрасываем коллекции
    this.objects = new Map();
    this.materials = new Map();
    this.animations = new Map();
    this.inheritedProperties = new Map();
  }

  /**
   * Интерпретирует корневой узел сцены
   * @param node Узел сцены
   */
  private interpretScene(node: SceneNode): void {
    console.log('Интерпретируем сцену:', node);
    
    // Устанавливаем фон сцены по умолчанию
    this.scene.background = new THREE.Color(0x1a1a1a);

    // Обрабатываем дочерние узлы
    if (node.children && node.children.length > 0) {
      console.log('Количество дочерних узлов:', node.children.length);
      for (const child of node.children) {
        console.log('Обрабатываем дочерний узел:', child.type);
        switch (child.type) {
          case 'parameters':
            this.interpretParameters(child as ParametersNode);
            break;
          case 'objects':
            this.interpretObjects(child as ObjectsNode);
            break;
          case 'lights':
            this.interpretLights(child as LightsNode);
            break;
          default:
            console.warn(`Неизвестный тип узла в сцене: ${child.type}`);
        }
      }
    } else {
      console.warn('Сцена не содержит дочерних узлов');
    }

    // Добавляем сетку и оси координат для ориентации
    this.addHelpers();
  }

  /**
   * Добавляет вспомогательные объекты для ориентации в сцене
   */
  private addHelpers(): void {
    // Добавляем сетку
    const gridHelper = new THREE.GridHelper(10, 10);
    this.scene.add(gridHelper);

    // Добавляем оси координат
    const axesHelper = new THREE.AxesHelper(5);
    this.scene.add(axesHelper);
  }

  /**
   * Интерпретирует узел параметров сцены
   * @param node Узел параметров
   */
  private interpretParameters(node: ParametersNode): void {
    for (const child of node.children) {
      switch (child.type) {
        case 'position':
          // Позиция сцены не влияет на Three.js сцену напрямую
          // Можно использовать для смещения всех объектов
          const posNode = child as PositionNode;
          console.log(`Позиция сцены: ${posNode.x}, ${posNode.y}, ${posNode.z}`);
          break;
        case 'scale':
          this.interpretScale(child as ScaleNode);
          break;
        default:
          console.warn(`Неизвестный тип узла в параметрах: ${child.type}`);
      }
    }
  }

  /**
   * Интерпретирует узел масштаба
   * @param node Узел масштаба
   */
  private interpretScale(node: ScaleNode): void {
    let width = 1, height = 1, depth = 1;

    for (const child of node.children) {
      if (child.type === 'width' || child.type === 'height' || child.type === 'depth') {
        const dimNode = child as DimensionNode;
        const value = typeof dimNode.value === 'string' ? parseFloat(dimNode.value) : dimNode.value;
        
        if (child.type === 'width') width = value;
        else if (child.type === 'height') height = value;
        else if (child.type === 'depth') depth = value;
      }
    }

    console.log(`Масштаб сцены: ${width}, ${height}, ${depth}`);
    // В Three.js масштаб сцены не устанавливается напрямую
    // Можно использовать для масштабирования всех объектов
  }

  /**
   * Интерпретирует узел объектов
   * @param node Узел объектов
   */
  private interpretObjects(node: ObjectsNode): void {
    for (const child of node.children) {
      if (child.type === 'type') {
        this.interpretType(child as TypeNode);
      }
    }
  }

  /**
   * Интерпретирует узел типа объекта
   * @param node Узел типа
   */
  private interpretType(node: TypeNode): void {
    const objectType = node.objectType;
    let object: THREE.Object3D | null = null;

    // Создаем объект в зависимости от типа
    switch (objectType) {
      case 'cube':
        object = this.createCube();
        break;
      case 'sphere':
        object = this.createSphere();
        break;
      default:
        console.warn(`Неподдерживаемый тип объекта: ${objectType}`);
        return;
    }

    if (!object) return;

    // Применяем свойства к объекту
    if (node.children && node.children.length > 0) {
      this.applyProperties(object, node.children);
    } else {
      console.log(`Объект типа ${objectType} не имеет свойств`);
    }

    // Добавляем объект на сцену
    this.scene.add(object);
    console.log(`Добавлен объект типа ${objectType} на сцену`);
    
    // Сохраняем объект в коллекции
    const objectId = `${objectType}_${this.objects.size}`;
    this.objects.set(objectId, object);
  }

  /**
 * Создает куб с базовыми параметрами
 * Цвет и размер будут установлены позже через applyColor и applyScale
 */
private createCube(): THREE.Mesh {
  // Создаем геометрию с размером 1x1x1, размер будет изменен позже через applyScale
  const geometry = new THREE.BoxGeometry(1, 2, 3);
  
  // Создаем базовый материал без явного указания цвета
  // Цвет будет установлен позже через applyColor
  const material = new THREE.MeshStandardMaterial({ 
    roughness: 0.7,
    metalness: 0.2
  });
  
  // Создаем меш
  const cube = new THREE.Mesh(geometry, material);
  
  return cube;
}

/**
 * Создает сферу с базовыми параметрами
 * Цвет и размер будут установлены позже через applyColor и applyScale
 */
private createSphere(): THREE.Mesh {
  // Создаем геометрию сферы с базовым радиусом, размер будет изменен через applyScale
  const geometry = new THREE.SphereGeometry(0.5, 32, 32);
  
  // Создаем базовый материал без явного указания цвета
  // Цвет будет установлен позже через applyColor
  const material = new THREE.MeshStandardMaterial({ 
    roughness: 0.7,
    metalness: 0.2
  });
  
  // Создаем меш
  const sphere = new THREE.Mesh(geometry, material);
  
  return sphere;
}

  private applyProperties(object: THREE.Object3D, properties: ASTNode[]): void {
    console.log(`Применяем свойства к объекту:`, properties);
    
    for (const prop of properties) {
      console.log(`Обрабатываем свойство:`, prop.type);
      
      switch (prop.type) {
        case 'position':
          this.applyPosition(object, prop as PositionNode);
          break;
        case 'scale':
          this.applyScale(object, prop as ScaleNode);
          break;
        case 'color':
          this.applyColor(object, prop as ColorNode);
          break;
        case 'modifiers':
          this.applyModifiers(object, prop as ModifiersNode);
          break;
        case 'radius':
          this.applyRadius(object, prop as RadiusNode);
          break;
        case 'inherit':
          this.applyInherit(object, prop as InheritNode);
          break;
        default:
          console.warn(`Неизвестное свойство объекта: ${prop.type}`);
      }
    }
  }

  /**
   * Применяет позицию к объекту
   * @param object Объект Three.js
   * @param node Узел позиции
   */
  private applyPosition(object: THREE.Object3D, node: PositionNode): void {
    object.position.set(node.x, node.y, node.z);
  }

  /**
   * Применяет масштаб к объекту
   * @param object Объект Three.js
   * @param node Узел масштаба
   */
  private applyScale(object: THREE.Object3D, node: ScaleNode): void {
    let width = 1, height = 1, depth = 1;
    
    console.log('Применяем масштаб:', node);

    if (!node.children || node.children.length === 0) {
      console.warn('Узел масштаба не содержит дочерних элементов');
      return;
    }

    for (const child of node.children) {
      if (child.type === 'width' || child.type === 'height' || child.type === 'depth') {
        const dimNode = child as DimensionNode;
        let value: number;
        
        if (typeof dimNode.value === 'number') {
          // Числовое значение (1 = 100px)
          value = dimNode.value;
          console.log(`Получено числовое значение ${value} для ${child.type}`);
        } else if (typeof dimNode.value === 'string') {
          // Обработка строковых значений с единицами измерения
          const strValue = String(dimNode.value).trim();
          console.log(`Обрабатываем строковое значение: ${strValue}`);
          
          if (strValue.endsWith('px')) {
            // Значение в пикселях (100px = 1)
            const numValue = parseFloat(strValue);
            value = numValue / 100;
            console.log(`Пиксельное значение ${numValue}px преобразовано в масштаб ${value}`);
          } else {
            // Просто число в строке
            value = parseFloat(strValue);
            console.log(`Числовое значение в строке: ${value}`);
          }
          
          // Проверяем, что значение корректное
          if (isNaN(value)) {
            console.warn(`Неверное значение для ${child.type}: ${strValue}, используем значение по умолчанию`);
            value = 1;
          }
        } else {
          value = 1; // Значение по умолчанию
          console.log(`Используем значение по умолчанию для ${child.type}: ${value}`);
        }
        
        console.log(`Применяем размер ${child.type}: ${value} (исходное значение: ${dimNode.value})`);
        
        if (child.type === 'width') width = value;
        else if (child.type === 'height') height = value;
        else if (child.type === 'depth') depth = value;
      }
    }

    console.log(`Устанавливаем масштаб: ${width}, ${height}, ${depth}`);
  
    // Сохраняем текущий масштаб для логирования
    const currentScale = object.scale.clone();
    console.log(`Текущий масштаб объекта: x=${currentScale.x}, y=${currentScale.y}, z=${currentScale.z}`);
  
    // Применяем новый масштаб - создаем новый вектор вместо модификации существующего
    object.scale.x = width;
    object.scale.y = height;
    object.scale.z = depth;
  
    // Дополнительно применяем масштаб через set для надежности
    object.scale.set(width, height, depth);

    // Проверяем, что масштаб действительно применился
    console.log(`Масштаб после применения: x=${object.scale.x}, y=${object.scale.y}, z=${object.scale.z}`);
  
    // Дополнительно обновляем матрицу объекта
    object.updateMatrix();
  
    // Сохраняем масштаб для наследования
    this.inheritedProperties.set('scale', { width, height, depth });
  }

  /**
   * Применяет цвет к объекту
   * @param object Объект Three.js
   * @param node Узел цвета
   */
  private applyColor(object: THREE.Object3D, node: ColorNode): void {
    if (!(object instanceof THREE.Mesh)) {
      return;
    }

    // Инициализируем цвет по умолчанию
    let color = new THREE.Color(0xffffff);

    if (node.value !== undefined && node.value !== null) {
      // Обработка различных форматов цвета
      const colorValue = String(node.value).trim().toLowerCase();
      
      // Предопределенные цвета
      const predefinedColors: {[key: string]: number} = {
        'red': 0xff0000,
        'green': 0x00ff00,
        'blue': 0x0000ff,
        'yellow': 0xffff00,
        'cyan': 0x00ffff,
        'magenta': 0xff00ff,
        'white': 0xffffff,
        'black': 0x000000,
        'gray': 0x808080,
        'orange': 0xffa500,
        'purple': 0x800080,
        'brown': 0xa52a2a
      };
      
      if (predefinedColors[colorValue] !== undefined) {
        // Название цвета
        color = new THREE.Color(predefinedColors[colorValue]);
      } else if (colorValue.startsWith('#')) {
        // HEX формат (#RRGGBB)
        color = new THREE.Color(colorValue);
      } else {
        // Пробуем обработать как CSS цвет
        try {
          color = new THREE.Color(colorValue);
        } catch (e) {
          color = new THREE.Color(0xffffff);
        }
      }
    } else if (node.children && node.children.length > 0) {
      // RGB компоненты
      let r = 1, g = 1, b = 1;

      for (const child of node.children) {
        if (child.type === 'red' || child.type === 'green' || child.type === 'blue') {
          const colorNode = child as ColorComponentNode;
          let value = 1; // Значение по умолчанию
          
          if (typeof colorNode.value === 'number') {
            // Числовое значение от 0 до 1
            value = colorNode.value;
          } else if (typeof colorNode.value === 'string') {
            // Строковое значение
            const strValue = String(colorNode.value).trim();
            if (strValue.endsWith('%')) {
              // Процентное значение (100% = 1)
              value = parseFloat(strValue) / 100;
            } else {
              // Просто число
              value = parseFloat(strValue);
            }
          }
          
          // Ограничиваем значения в диапазоне от 0 до 1
          value = Math.max(0, Math.min(1, value));
          
          if (child.type === 'red') r = value;
          else if (child.type === 'green') g = value;
          else if (child.type === 'blue') b = value;
        }
      }

      color = new THREE.Color(r, g, b);
    }

    // Применяем цвет к материалу
    if (object.material instanceof THREE.MeshStandardMaterial ||
        object.material instanceof THREE.MeshBasicMaterial ||
        object.material instanceof THREE.MeshPhongMaterial ||
        object.material instanceof THREE.MeshLambertMaterial) {
      
      // Применяем цвет к материалу - создаем новый цвет напрямую
      object.material.color = new THREE.Color(color.getHex());
      object.material.needsUpdate = true;
    } else if (Array.isArray(object.material)) {
      // Обработка массива материалов
      for (const mat of object.material) {
        if (mat instanceof THREE.MeshStandardMaterial ||
            mat instanceof THREE.MeshBasicMaterial ||
            mat instanceof THREE.MeshPhongMaterial ||
            mat instanceof THREE.MeshLambertMaterial) {
          mat.color = new THREE.Color(color.getHex());
          mat.needsUpdate = true;
        }
      }
    }
    
    // Сохраняем цвет для наследования
    this.inheritedProperties.set('color', color);
  }

  /**
   * Применяет модификаторы к объекту
   * @param object Объект Three.js
   * @param node Узел модификаторов
   */
  private applyModifiers(object: THREE.Object3D, node: ModifiersNode): void {
    for (const modifier of node.children) {
      switch (modifier.type) {
        case 'pulse':
          this.applyPulse(object, modifier as PulseNode);
          break;
        case 'shader':
          this.applyShader(object, modifier as ShaderNode);
          break;
        case 'texture':
          this.applyTexture(object, modifier as TextureNode);
          break;
        case 'shadow':
          this.applyShadow(object, modifier as ShadowNode);
          break;
        case 'border':
          this.applyBorder(object, modifier as BorderNode);
          break;
        default:
          console.warn(`Неизвестный модификатор: ${modifier.type}`);
      }
    }
  }

  /**
   * Применяет пульсацию к объекту
   * @param object Объект Three.js
   * @param node Узел пульсации
   */
  private applyPulse(object: THREE.Object3D, node: PulseNode): void {
    let frequency = 1.0; // По умолчанию 1 Гц

    for (const child of node.children) {
      if (child.type === 'frequency') {
        frequency = (child as FrequencyNode).value;
      }
    }

    // Создаем анимацию пульсации
    const objectId = this.getObjectId(object);
    if (objectId) {
      this.animations.set(objectId + '_pulse', (time: number) => {
        const scale = 1 + 0.2 * Math.sin(2 * Math.PI * frequency * time);
        object.scale.set(scale, scale, scale);
      });
    }
  }
  
  /**
   * Применяет шейдер к объекту
   * @param object Объект Three.js
   * @param node Узел шейдера
   */
  private applyShader(object: THREE.Object3D, node: ShaderNode): void {
    if (!(object instanceof THREE.Mesh)) return;

    let shaderType = '';
    let shaderCode = '';

    for (const child of node.children) {
      if (child.type === 'type') {
        shaderType = (child as ShaderTypeNode).value;
      } else if (child.type === 'code') {
        shaderCode = (child as ShaderCodeNode).value;
      }
    }

    if (shaderType === 'glsl' && shaderCode) {
      console.log('Применение GLSL шейдера:', shaderCode);
      // Реализация шейдера требует более сложной логики
      // и использования ShaderMaterial в Three.js
    }
  }

  /**
   * Применяет текстуру к объекту
   * @param object Объект Three.js
   * @param node Узел текстуры
   */
  private applyTexture(_object: THREE.Object3D, _node: TextureNode): void {
    // Реализация загрузки и применения текстуры
    console.log('Применение текстуры к объекту');
  }

  /**
   * Применяет тень к объекту
   * @param object Объект Three.js
   * @param node Узел тени
   */
  private applyShadow(object: THREE.Object3D, node: ShadowNode): void {
    if (!(object instanceof THREE.Mesh)) return;

    let enabled = false;
    // Не используем intensity пока, но может понадобиться в будущем
    // let intensity = 0.5;

    for (const child of node.children) {
      if (child.type === 'enabled') {
        // Приводим к типу с value
        const enabledNode = child as unknown as { value: string };
        enabled = enabledNode.value === 'true';
      } else if (child.type === 'intensity') {
        // Приводим к типу с value
        // const intensityNode = child as unknown as { value: string };
        // intensity = parseFloat(intensityNode.value);
      }
    }

    if (enabled) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  }

  /**
   * Применяет границу к объекту
   * @param object Объект Three.js
   * @param node Узел границы
   */
  private applyBorder(_object: THREE.Object3D, _node: BorderNode): void {
    // Реализация границы объекта
    // Может потребоваться создание дополнительной геометрии или материала
    console.log('Применение границы к объекту');
  }

  /**
   * Применяет радиус скругления к объекту
   * @param object Объект Three.js
   * @param node Узел радиуса
   */
  private applyRadius(_object: THREE.Object3D, node: RadiusNode): void {
    // Для применения радиуса скругления к кубу нужно пересоздать геометрию
    // с использованием BoxGeometry с параметрами скругления
    console.log(`Применение радиуса скругления: ${node.value}`);
  }

  /**
   * Применяет наследование свойств
   * @param object Объект Three.js
   * @param node Узел наследования
   */
  private applyInherit(object: THREE.Object3D, node: InheritNode): void {
    const property = node.property;
    
    if (this.inheritedProperties.has(property)) {
      const value = this.inheritedProperties.get(property);
      
      switch (property) {
        case 'color':
          if (object instanceof THREE.Mesh && object.material instanceof THREE.Material) {
            (object.material as THREE.MeshStandardMaterial).color = value;
          }
          break;
        // Добавьте другие свойства по мере необходимости
        default:
          console.warn(`Неизвестное наследуемое свойство: ${property}`);
      }
    }
  }

  /**
   * Интерпретирует узел освещения
   * @param node Узел освещения
   */
  private interpretLights(node: LightsNode): void {
    for (const child of node.children) {
      if (child.type === 'type') {
        const typeNode = child as TypeNode;
        const lightType = typeNode.objectType;
        
        switch (lightType) {
          case 'ambient':
            this.createAmbientLight(typeNode.children);
            break;
          case 'point':
            this.createPointLight(typeNode.children);
            break;
          case 'directional':
            this.createDirectionalLight(typeNode.children);
            break;
          default:
            console.warn(`Неподдерживаемый тип света: ${lightType}`);
        }
      }
    }
  }

  /**
   * Создает и добавляет на сцену окружающий свет
   * @param properties Свойства света
   */
  private createAmbientLight(properties: ASTNode[]): void {
    let color = new THREE.Color(0xffffff);
    let intensity = 0.5;

    for (const prop of properties) {
      if (prop.type === 'color') {
        color = this.parseColor(prop as ColorNode);
      } else if (prop.type === 'intensity') {
        intensity = parseFloat(String(prop.value || '0'));
      }
    }

    const light = new THREE.AmbientLight(color, intensity);
    this.scene.add(light);
  }

  /**
   * Создает и добавляет на сцену точечный свет
   * @param properties Свойства света
   */
  private createPointLight(properties: ASTNode[]): void {
    let color = new THREE.Color(0xffffff);
    let intensity = 1.0;
    let position = new THREE.Vector3(0, 5, 0);

    for (const prop of properties) {
      if (prop.type === 'color') {
        color = this.parseColor(prop as ColorNode);
      } else if (prop.type === 'intensity') {
        intensity = parseFloat(String(prop.value || '0'));
      } else if (prop.type === 'position') {
        const posNode = prop as PositionNode;
        position.set(posNode.x, posNode.y, posNode.z);
      }
    }

    const light = new THREE.PointLight(color, intensity);
    light.position.copy(position);
    this.scene.add(light);
  }

  /**
   * Создает и добавляет на сцену направленный свет
   * @param properties Свойства света
   */
  private createDirectionalLight(properties: ASTNode[]): void {
    let color = new THREE.Color(0xffffff);
    let intensity = 1.0;
    let position = new THREE.Vector3(5, 10, 7);

    for (const prop of properties) {
      if (prop.type === 'color') {
        color = this.parseColor(prop as ColorNode);
      } else if (prop.type === 'intensity') {
        intensity = parseFloat(String(prop.value || '0'));
      } else if (prop.type === 'position') {
        const posNode = prop as PositionNode;
        position.set(posNode.x, posNode.y, posNode.z);
      }
    }

    const light = new THREE.DirectionalLight(color, intensity);
    light.position.copy(position);
    this.scene.add(light);
  }

  /**
   * Парсит узел цвета в объект THREE.Color
   * @param node Узел цвета
   */
  private parseColor(node: ColorNode): THREE.Color {
    if (node.value !== undefined) {
      // CSS-стиль цвета
      return new THREE.Color(String(node.value));
    } else if (node.children) {
      // RGB компоненты
      let r = 1, g = 1, b = 1;

      for (const child of node.children) {
        if (child.type === 'red' || child.type === 'green' || child.type === 'blue') {
          const colorNode = child as ColorComponentNode;
          if (child.type === 'red') r = colorNode.value;
          else if (child.type === 'green') g = colorNode.value;
          else if (child.type === 'blue') b = colorNode.value;
        }
      }

      return new THREE.Color(r, g, b);
    }

    // По умолчанию белый
    return new THREE.Color(0xffffff);
  }

  /**
   * Получает идентификатор объекта из коллекции
   * @param object Объект Three.js
   */
  private getObjectId(object: THREE.Object3D): string | null {
    for (const [id, obj] of this.objects.entries()) {
      if (obj === object) {
        return id;
      }
    }
    return null;
  }

  /**
   * Обновляет анимации
   * @param time Текущее время в секундах
   */
  updateAnimations(time: number): void {
    for (const animation of this.animations.values()) {
      animation(time);
    }
  }
}
