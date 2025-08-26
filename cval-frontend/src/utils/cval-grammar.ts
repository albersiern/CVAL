export const cvalGrammar = {
  scopeName: 'source.cval',
  patterns: [
    // Ключевые слова верхнего уровня (scene, parameters, objects, lights)
    {
      match: '\\b(scene|parameters|objects|lights)\\b',
      name: 'keyword.control.cval'
    },
    // Свойства объектов (position, scale, color, etc.)
    {
      match: '\\b(position|scale|width|height|depth|color|red|green|blue|modifiers|frequency|shader|type|code|texture|shadow|enabled|intensity|border|size|radius|point)\\b',
      name: 'variable.parameter.cval'
    },
    // Типы (glsl, none, outline)
    {
      match: '\\b(glsl|none|outline)\\b',
      name: 'entity.name.type.cval'
    },
    // Числа (0, 1, 2.0, etc.)
    {
      match: '\\b\\d+(\\.\\d+)?\\b',
      name: 'constant.numeric.cval'
    },
    // Строки ("text")
    {
      begin: '"',
      end: '"',
      name: 'string.quoted.double.cval'
    },
    // Комментарии (# comment)
    {
      match: '#.*$',
      name: 'comment.line.number-sign.cval'
    },
    // Функции (mainImage, etc.)
    {
      match: '\\b(mainImage|void|vec[234]|fragColor|fragCoord)\\b',
      name: 'entity.name.function.cval'
    },
    // GLSL специфичные ключевые слова
    {
      match: '\\b(in|out|uniform|varying|const|attribute|iResolution|iTime|sin|cos)\\b',
      name: 'support.function.cval'
    }
  ]
};
