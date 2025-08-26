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
  InheritNode,
  ParseResult,
  ParseError
} from './types';

/**
 * Парсер языка CVAL
 * Преобразует код CVAL в абстрактное синтаксическое дерево (AST)
 */
export class CvalParser {
  private lines: string[];
  private currentLine: number = 0;
  private errors: ParseError[] = [];

  constructor() {
    this.lines = [];
  }

  /**
   * Парсит код CVAL и возвращает AST
   * @param code Код CVAL
   * @returns Результат парсинга с AST и ошибками
   */
  parse(code: string): ParseResult {
    this.lines = code.split('\n');
    this.currentLine = 0;
    this.errors = [];

    try {
      const ast = this.parseScene();
      return {
        ast,
        errors: this.errors
      };
    } catch (error) {
      this.errors.push({
        message: error instanceof Error ? error.message : 'Неизвестная ошибка парсинга',
        line: this.currentLine,
        column: 0
      });
      return {
        ast: null,
        errors: this.errors
      };
    }
  }

  /**
   * Определяет уровень отступа строки
   * @param line Строка для анализа
   * @returns Количество отступов (2 пробела = 1 отступ)
   */
  private getIndent(line: string): number {
    // Подсчитываем количество пробелов в начале строки
    const match = line.match(/^(\s*)/);
    if (!match) return 0;
    
    // Возвращаем количество пробелов, разделенное на 2 (стандартный отступ)
    return Math.floor(match[1].length / 2);
  }

  /**
   * Проверяет, имеет ли узел дочерние элементы на основе отступов
   * @param currentIndent Текущий уровень отступа
   * @returns true, если следующая строка имеет больший отступ
   */
  private hasChildren(currentIndent: number): boolean {
    if (this.currentLine + 1 >= this.lines.length) return false;
    const nextLine = this.lines[this.currentLine + 1];
    if (!nextLine.trim()) return false;
    const nextIndent = this.getIndent(nextLine);
    console.log(`hasChildren: текущий отступ ${currentIndent}, следующий отступ ${nextIndent}, следующая строка: '${nextLine}'`);
    return nextIndent > currentIndent;
  }

  /**
   * Парсит корневой узел сцены
   */
  private parseScene(): SceneNode | null {
    // Ищем ключевое слово 'scene' на верхнем уровне
    while (this.currentLine < this.lines.length) {
      const line = this.lines[this.currentLine].trim();
      
      // Пропускаем пустые строки и комментарии
      if (line === '' || line.startsWith('#')) {
        this.currentLine++;
        continue;
      }

      if (line === 'scene') {
        const sceneNode: SceneNode = {
          type: 'scene',
          indent: 0,
          line: this.currentLine,
          column: 0,
          children: []
        };

        this.currentLine++;
        sceneNode.children = this.parseChildren(1); // Ожидаем отступ 1 для дочерних элементов
        return sceneNode;
      } else {
        this.errors.push({
          message: `Ожидалось ключевое слово 'scene', получено: ${line}`,
          line: this.currentLine,
          column: 0
        });
        this.currentLine++;
      }
    }

    return null;
  }

  /**
   * Парсит дочерние узлы с заданным отступом
   * @param expectedIndent Ожидаемый отступ для дочерних узлов
   */
  private parseChildren(expectedIndent: number): ASTNode[] {
    const children: ASTNode[] = [];
    
    console.log(`Парсинг дочерних узлов с ожидаемым отступом ${expectedIndent}`);
    
    while (this.currentLine < this.lines.length) {
      const line = this.lines[this.currentLine];
      const indent = this.getIndent(line);
      
      console.log(`Строка ${this.currentLine}: '${line}', отступ: ${indent}, ожидаемый отступ: ${expectedIndent}`);
      
      // Если отступ меньше ожидаемого, значит мы вышли из текущего блока
      if (indent < expectedIndent) {
        console.log(`Выход из блока: отступ ${indent} меньше ожидаемого ${expectedIndent}`);
        break;
      }
      
      // Если отступ равен ожидаемому, парсим узел
      if (indent === expectedIndent) {
        const trimmedLine = line.trim();
        
        // Пропускаем пустые строки и комментарии
        if (trimmedLine === '' || trimmedLine.startsWith('#')) {
          console.log(`Пропуск пустой строки или комментария: '${trimmedLine}'`);
          this.currentLine++;
          continue;
        }
        
        console.log(`Парсинг узла: '${trimmedLine}'`);
        const node = this.parseNode(trimmedLine, indent);
        if (node) {
          console.log(`Добавлен узел типа ${node.type}`);
          children.push(node);
          
          // Если у узла есть дочерние элементы, парсим их
          this.currentLine++;
          if (this.hasChildren(indent)) {
            console.log(`Узел ${node.type} имеет дочерние элементы`);
            const childNodes = this.parseChildren(indent + 1); // Используем текущий отступ + 1
            if (node.children && Array.isArray(node.children)) {
              node.children = childNodes;
            } else {
              (node as any).children = childNodes;
            }
          }
        } else {
          console.log(`Не удалось создать узел для '${trimmedLine}'`);
          this.currentLine++;
        }
      } else {
        // Если отступ больше ожидаемого, это ошибка в структуре
        this.errors.push({
          message: `Неожиданный отступ: ${indent}, ожидался: ${expectedIndent}`,
          line: this.currentLine,
          column: 0
        });
        this.currentLine++;
      }
    }
    
    return children;
  }

  /**
   * Парсит отдельный узел на основе ключевого слова
   * @param line Строка для парсинга
   * @param indent Текущий отступ
   */
  private parseNode(line: string, indent: number): ASTNode | null {
    const parts = line.split(/\s+/);
    const keyword = parts[0];
    
    console.log(`Парсинг узла: '${line}', ключевое слово: '${keyword}', части:`, parts);
    
    switch (keyword) {
      case 'parameters':
        return this.parseParameters(indent);
      case 'position':
        return this.parsePosition(line, indent);
      case 'scale':
        return this.parseScale(indent);
      case 'objects':
        return this.parseObjects(indent);
      case 'type':
        return this.parseType(line, indent);
      case 'color':
        return this.parseColor(line, indent);
      case 'modifiers':
        return this.parseModifiers(indent);
      case 'pulse':
        return this.parsePulse(indent);
      case 'shader':
        return this.parseShader(indent);
      case 'texture':
        return this.parseTexture(indent);
      case 'shadow':
        return this.parseShadow(indent);
      case 'border':
        return this.parseBorder(indent);
      case 'radius':
        return this.parseRadius(line, indent);
      case 'lights':
        return this.parseLights(indent);
      case 'inherit':
        return this.parseInherit(line, indent);
      case 'width':
      case 'height':
      case 'depth':
        return this.parseDimension(line, indent);
      case 'red':
      case 'green':
      case 'blue':
        return this.parseColorComponent(line, indent);
      case 'frequency':
        return this.parseFrequency(line, indent);
      case 'code':
        return this.parseShaderCode(indent);
      default:
        this.errors.push({
          message: `Неизвестное ключевое слово: ${keyword}`,
          line: this.currentLine,
          column: 0
        });
        this.currentLine++;
        return null;
    }
  }

  private parseParameters(indent: number): ParametersNode {
    const node: ParametersNode = {
      type: 'parameters',
      indent,
      line: this.currentLine,
      column: indent * 2,
      children: []
    };
    
    this.currentLine++;
    node.children = this.parseChildren(indent + 1);
    
    return node;
  }
  
  private parsePosition(line: string, indent: number): PositionNode {
    const parts = line.trim().split(/\s+/);
    console.log(`parsePosition: строка '${line}', части:`, parts);
    
    if (parts.length < 4) {
      this.errors.push({
        message: 'Ожидались координаты позиции (x y z)',
        line: this.currentLine,
        column: indent * 2
      });
    }
    
    const node: PositionNode = {
      type: 'position',
      indent,
      line: this.currentLine,
      column: indent * 2,
      x: parseFloat(parts[1] || '0'),
      y: parseFloat(parts[2] || '0'),
      z: parseFloat(parts[3] || '0')
    };
    
    this.currentLine++;
    return node;
  }
  
  private parseScale(indent: number): ScaleNode {
    const node: ScaleNode = {
      type: 'scale',
      indent,
      line: this.currentLine,
      column: indent * 2,
      children: []
    };
    
    this.currentLine++;
    node.children = this.parseChildren(indent + 1);
    
    return node;
  }
  
  private parseDimension(line: string, indent: number): DimensionNode {
    const parts = line.trim().split(/\s+/);
    console.log(`parseDimension: строка '${line}', части:`, parts);
    const dimensionType = parts[0] as 'width' | 'height' | 'depth';
    let value: number | string = 0;
    let unit: string | undefined;
    
    if (parts.length > 1) {
      const valueStr = parts[1];
      
      // Проверяем, является ли значение CSS-стилем {value}
      if (valueStr.startsWith('{') && valueStr.endsWith('}')) {
        const cssValue = valueStr.substring(1, valueStr.length - 1);
        
        // Извлекаем числовое значение и единицу измерения
        const match = cssValue.match(/^(\\d+(?:\\.\\d+)?)([a-zA-Z%]+)?$/);
        if (match) {
          value = parseFloat(match[1]);
          unit = match[2];
        } else {
          value = cssValue; // Если не удалось разобрать, сохраняем как строку
        }
      } else {
        value = parseFloat(valueStr);
      }
    }
    
    const node: DimensionNode = {
      type: dimensionType,
      indent,
      line: this.currentLine,
      column: indent * 2,
      value,
      unit
    };
    
    this.currentLine++;
    return node;
  }
  
  private parseObjects(indent: number): ObjectsNode {
    const node: ObjectsNode = {
      type: 'objects',
      indent,
      line: this.currentLine,
      column: indent * 2,
      children: []
    };
    
    this.currentLine++;
    node.children = this.parseChildren(indent + 1);
    
    return node;
  }
  
  private parseType(line: string, indent: number): TypeNode {
    const parts = line.trim().split(/\s+/);
    console.log(`parseType: строка '${line}', части:`, parts);
    
    if (parts.length < 2) {
      this.errors.push({
        message: 'Ожидался тип объекта (cube, sphere и т.д.)',
        line: this.currentLine,
        column: indent * 2
      });
    }
    
    const node: TypeNode = {
      type: 'type',
      indent,
      line: this.currentLine,
      column: indent * 2,
      objectType: parts[1] || '',
      children: []
    };
    
    this.currentLine++;
    node.children = this.parseChildren(indent + 1);
    
    return node;
  }
  
  private parseColor(line: string, indent: number): ColorNode {
    const parts = line.trim().split(/\s+/);
    console.log(`parseColor: строка '${line}', части:`, parts);
    const node: ColorNode = {
      type: 'color',
      indent,
      line: this.currentLine,
      column: indent * 2
    };
    
    // Проверяем, является ли цвет CSS-стилем {value}
    if (parts.length > 1 && parts[1].startsWith('{') && parts[1].endsWith('}')) {
      node.value = parts[1].substring(1, parts[1].length - 1);
      this.currentLine++;
    } else {
      this.currentLine++;
      node.children = this.parseChildren(indent + 1);
    }
    
    return node;
  }
  
  private parseColorComponent(line: string, indent: number): ColorComponentNode {
    const parts = line.trim().split(/\s+/);
    console.log(`parseColorComponent: строка '${line}', части:`, parts);
    const componentType = parts[0] as 'red' | 'green' | 'blue';
    
    if (parts.length < 2) {
      this.errors.push({
        message: `Ожидалось значение для компонента цвета ${componentType}`,
        line: this.currentLine,
        column: indent * 2
      });
    }
    
    const node: ColorComponentNode = {
      type: componentType,
      indent,
      line: this.currentLine,
      column: indent * 2,
      value: parseFloat(parts[1] || '0')
    };
    
    this.currentLine++;
    return node;
  }
  
  private parseModifiers(indent: number): ModifiersNode {
    const node: ModifiersNode = {
      type: 'modifiers',
      indent,
      line: this.currentLine,
      column: indent * 2,
      children: []
    };
    
    this.currentLine++;
    node.children = this.parseChildren(indent + 1);
    
    return node;
  }
  
  private parsePulse(indent: number): PulseNode {
    const node: PulseNode = {
      type: 'pulse',
      indent,
      line: this.currentLine,
      column: indent * 2,
      children: []
    };
    
    this.currentLine++;
    node.children = this.parseChildren(indent + 1);
    
    return node;
  }
  
  private parseFrequency(line: string, indent: number): FrequencyNode {
    const parts = line.trim().split(/\s+/);
    console.log(`parseFrequency: строка '${line}', части:`, parts);
    
    if (parts.length < 2) {
      this.errors.push({
        message: 'Ожидалось значение частоты',
        line: this.currentLine,
        column: indent * 2
      });
    }
    
    const node: FrequencyNode = {
      type: 'frequency',
      indent,
      line: this.currentLine,
      column: indent * 2,
      value: parseFloat(parts[1] || '0')
    };
    
    this.currentLine++;
    return node;
  }
  
  private parseShader(indent: number): ShaderNode {
    const node: ShaderNode = {
      type: 'shader',
      indent,
      line: this.currentLine,
      column: indent * 2,
      children: []
    };
    
    this.currentLine++;
    node.children = this.parseChildren(indent + 1);
    
    return node;
  }
  
  private parseShaderCode(indent: number): ShaderCodeNode {
    const node: ShaderCodeNode = {
      type: 'code',
      indent,
      line: this.currentLine,
      column: indent * 2,
      value: ''
    };

    this.currentLine++;

    // Собираем многострочный код шейдера
    let codeLines: string[] = [];
    while (this.currentLine < this.lines.length) {
      const line = this.lines[this.currentLine];
      const lineIndent = this.getIndent(line);

      if (lineIndent <= indent) {
        break;
      }
      
      codeLines.push(line.substring(lineIndent * 2)); // Удаляем отступы
      this.currentLine++;
    }
    
    node.value = codeLines.join('\n');
    return node;
  }
  
  private parseTexture(indent: number): TextureNode {
    const node: TextureNode = {
      type: 'texture',
      indent,
      line: this.currentLine,
      column: indent * 2,
      children: []
    };
    
    this.currentLine++;
    node.children = this.parseChildren(indent + 1);
    
    return node;
  }
  
  private parseShadow(indent: number): ShadowNode {
    const node: ShadowNode = {
      type: 'shadow',
      indent,
      line: this.currentLine,
      column: indent * 2,
      children: []
    };
    
    this.currentLine++;
    node.children = this.parseChildren(indent + 1);
    
    return node;
  }
  
  private parseBorder(indent: number): BorderNode {
    const node: BorderNode = {
      type: 'border',
      indent,
      line: this.currentLine,
      column: indent * 2,
      children: []
    };
    
    this.currentLine++;
    node.children = this.parseChildren(indent + 1);
    
    return node;
  }
  
  private parseRadius(line: string, indent: number): RadiusNode {
    const parts = line.trim().split(/\s+/);
    console.log(`parseRadius: строка '${line}', части:`, parts);
    
    if (parts.length < 2) {
      this.errors.push({
        message: 'Ожидалось значение радиуса',
        line: this.currentLine,
        column: indent * 2
      });
    }
    
    const node: RadiusNode = {
      type: 'radius',
      indent,
      line: this.currentLine,
      column: indent * 2,
      value: parseFloat(parts[1] || '0')
    };
    
    this.currentLine++;
    return node;
  }
  
  private parseLights(indent: number): LightsNode {
    const node: LightsNode = {
      type: 'lights',
      indent,
      line: this.currentLine,
      column: indent * 2,
      children: []
    };
    
    this.currentLine++;
    node.children = this.parseChildren(indent + 1);
    
    return node;
  }
  
  private parseInherit(line: string, indent: number): InheritNode {
    const parts = line.trim().split(/\s+/);
    console.log(`parseInherit: строка '${line}', части:`, parts);
    
    if (parts.length < 2) {
      this.errors.push({
        message: 'Ожидалось имя свойства для наследования',
        line: this.currentLine,
        column: indent * 2
      });
    }
    
    const node: InheritNode = {
      type: 'inherit',
      indent,
      line: this.currentLine,
      column: indent * 2,
      property: parts[1] || ''
    };
    
    this.currentLine++;
    return node;
  }
}
