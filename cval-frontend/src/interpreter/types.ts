/**
 * Типы для абстрактного синтаксического дерева (AST) языка CVAL
 */

// Базовый тип для всех узлов AST
export interface ASTNode {
  type: string;
  indent: number;
  line: number;
  column: number;
  value?: string | number; // Добавляем опциональное свойство value для узлов со значениями
  children?: ASTNode[]; // Опциональное свойство для дочерних узлов
}

// Корневой узел сцены
export interface SceneNode extends ASTNode {
  type: 'scene';
  children: ASTNode[];
}

// Узел параметров сцены
export interface ParametersNode extends ASTNode {
  type: 'parameters';
  children: ASTNode[];
}

// Узел позиции
export interface PositionNode extends ASTNode {
  type: 'position';
  x: number;
  y: number;
  z: number;
}

// Узел масштаба
export interface ScaleNode extends ASTNode {
  type: 'scale';
  children: ASTNode[];
}

// Узел ширины, высоты, глубины
export interface DimensionNode extends ASTNode {
  type: 'width' | 'height' | 'depth';
  value: number | string;
  unit?: string; // px, em и т.д.
}

// Узел объектов
export interface ObjectsNode extends ASTNode {
  type: 'objects';
  children: ASTNode[];
}

// Узел типа объекта
export interface TypeNode extends ASTNode {
  type: 'type';
  objectType: string; // cube, sphere и т.д.
  children: ASTNode[];
}

// Узел цвета
export interface ColorNode extends ASTNode {
  type: 'color';
  children?: ASTNode[]; // Для компонентов RGB
  value?: string; // Для CSS-стиля {#FF0000}
}

// Узел компонента цвета
export interface ColorComponentNode extends ASTNode {
  type: 'red' | 'green' | 'blue';
  value: number; // 0-1
}

// Узел модификаторов
export interface ModifiersNode extends ASTNode {
  type: 'modifiers';
  children: ASTNode[];
}

// Узел пульсации
export interface PulseNode extends ASTNode {
  type: 'pulse';
  children: ASTNode[];
}

// Узел частоты
export interface FrequencyNode extends ASTNode {
  type: 'frequency';
  value: number;
}

// Узел шейдера
export interface ShaderNode extends ASTNode {
  type: 'shader';
  children: ASTNode[];
}

// Узел типа шейдера
export interface ShaderTypeNode extends ASTNode {
  type: 'type';
  value: string; // glsl и т.д.
}

// Узел кода шейдера
export interface ShaderCodeNode extends ASTNode {
  type: 'code';
  value: string;
}

// Узел текстуры
export interface TextureNode extends ASTNode {
  type: 'texture';
  children: ASTNode[];
}

// Узел тени
export interface ShadowNode extends ASTNode {
  type: 'shadow';
  children: ASTNode[];
}

// Узел границы
export interface BorderNode extends ASTNode {
  type: 'border';
  children: ASTNode[];
}

// Узел радиуса
export interface RadiusNode extends ASTNode {
  type: 'radius';
  value: number;
}

// Узел освещения
export interface LightsNode extends ASTNode {
  type: 'lights';
  children: ASTNode[];
}

// Узел наследования
export interface InheritNode extends ASTNode {
  type: 'inherit';
  property: string;
}

// Тип для результата парсинга
export interface ParseResult {
  ast: SceneNode | null;
  errors: ParseError[];
}

// Тип для ошибок парсинга
export interface ParseError {
  message: string;
  line: number;
  column: number;
}
