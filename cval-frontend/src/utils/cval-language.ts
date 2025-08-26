import hljs from 'highlight.js';

// Определяем кастомный язык CVAL для highlight.js
export function registerCvalLanguage() {
  // Определяем подъязык GLSL для использования внутри CVAL
  const GLSL_LANGUAGE = {
    name: 'glsl',
    keywords: {
      keyword: 'break continue discard do else for if return while switch case default',
      built_in: 'void bool int uint float double vec2 vec3 vec4 ivec2 ivec3 ivec4 bvec2 bvec3 bvec4 uvec2 uvec3 uvec4 mat2 mat3 mat4 sampler2D sampler3D samplerCube',
      type: 'attribute const uniform varying layout centroid flat smooth noperspective patch sample in out inout',
      literal: 'true false'
    },
    contains: [
      hljs.C_LINE_COMMENT_MODE,
      hljs.C_BLOCK_COMMENT_MODE,
      hljs.C_NUMBER_MODE,
      {
        className: 'function',
        beginKeywords: 'void main',
        end: '(\\(|$)',
        contains: [hljs.TITLE_MODE]
      },
      // Специальные функции и переменные GLSL
      {
        className: 'built_in',
        begin: '\\b(gl_Position|gl_FragCoord|gl_FragColor|texture|textureCube|sin|cos|tan|asin|acos|atan|pow|exp|log|sqrt|abs|sign|floor|ceil|fract|mod|min|max|clamp|mix|step|smoothstep|length|distance|dot|cross|normalize|reflect|refract|iTime|iResolution|fragCoord|fragColor)\\b'
      }
    ]
  };

  hljs.registerLanguage('cval', () => {
    return {
      name: 'cval',
      case_insensitive: false,
      keywords: {
        keyword: 'scene parameters objects lights',
        built_in: 'position scale width height depth color red green blue modifiers frequency shader type code texture shadow enabled intensity border size radius point pulse cube sphere',
        type: 'glsl none outline',
        literal: 'true false',
      },
      contains: [
        // Числа
        {
          className: 'number',
          begin: '\\b\\d+(\\.\\d+)?\\b',
          relevance: 0
        },
        // Строки
        {
          className: 'string',
          begin: '"', end: '"',
          contains: [{ begin: '\\\\.' }],
          relevance: 0
        },
        // Комментарии
        {
          className: 'comment',
          begin: '#', end: '$',
          contains: [
            {
              begin: '\\b(a|an|the|are|I|I\'m|isn\'t|don\'t|doesn\'t|won\'t|but|just|should|pretty|simply|enough|gonna|going|wtf|so|such|will|you|your|they|like|more)\\b'
            }
          ]
        },
        // GLSL блок кода
        {
          begin: 'code\\s*$',
          end: '(texture|shadow|^\\s+\\w+)',
          returnEnd: true,
          contains: [
            {
              begin: 'void\\s+mainImage',
              end: '}',
              subLanguage: 'glsl',
              contains: [hljs.C_LINE_COMMENT_MODE, hljs.C_BLOCK_COMMENT_MODE]
            }
          ],
          subLanguage: 'glsl'
        },
        // Атрибуты объектов
        {
          className: 'attribute',
          begin: '\\s+(position|scale|width|height|depth|color|red|green|blue|modifiers|frequency|shader|type|code|texture|shadow|enabled|intensity|border|size|radius)\\b',
          relevance: 10
        },
        // Типы объектов
        {
          className: 'title',
          begin: '\\s+(cube|sphere|point)\\b',
          relevance: 5
        }
      ]
    };
  });
  
  // Регистрируем GLSL как отдельный язык для использования внутри CVAL
  hljs.registerLanguage('glsl', () => GLSL_LANGUAGE);
}
