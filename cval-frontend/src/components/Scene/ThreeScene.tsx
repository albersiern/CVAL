import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { CvalEngine } from '../../interpreter';

interface ThreeSceneProps {
  width: number;
  height: number;
  code?: string; // Код CVAL для интерпретации
}

export const ThreeScene: React.FC<ThreeSceneProps> = ({ width, height, code = '' }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const engineRef = useRef<CvalEngine | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  // Ошибки парсинга и интерпретации
  const [parseErrors, setParseErrors] = useState<Array<{message: string, line: number, column: number}>>([]);

  // Инициализация сцены
  useEffect(() => {
    // Проверяем наличие контейнера для монтирования сцены
    if (!mountRef.current) {
      console.error('mountRef.current не найден');
      return;
    }
    
    console.log('Инициализация ThreeScene, контейнер:', mountRef.current);

    // Очищаем контейнер от предыдущих canvas элементов, если они есть
    while (mountRef.current.firstChild) {
      mountRef.current.removeChild(mountRef.current.firstChild);
    }

    const width = mountRef.current.clientWidth || 800;
    const height = mountRef.current.clientHeight || 600;
    console.log(`Размеры контейнера: ${width}x${height}`);

    // Создаем движок CVAL
    const cvalEngine = new CvalEngine();
    engineRef.current = cvalEngine;

    // Создаем камеру
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(3, 3, 5); // Устанавливаем камеру под углом для лучшего обзора
    camera.lookAt(0, 0, 0); // Направляем камеру на центр сцены
    cameraRef.current = camera;

    // Создаем рендерер
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000);
    rendererRef.current = renderer;

    // Добавляем canvas в контейнер
    mountRef.current.appendChild(renderer.domElement);
    console.log('Canvas добавлен в DOM:', renderer.domElement);

    // Создаем базовую сцену
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);
    sceneRef.current = scene;

    // Добавляем сетку и оси
    const gridHelper = new THREE.GridHelper(10, 10);
    scene.add(gridHelper);

    const axesHelper = new THREE.AxesHelper(5);
    scene.add(axesHelper);

    // Добавляем базовое освещение
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7);
    scene.add(directionalLight);
    
    // Создаем пустую сцену только с сеткой и осями
    console.log('Создана пустая сцена с сеткой и осями');

    // Функция анимации
    const animate = () => {
      animationFrameIdRef.current = requestAnimationFrame(animate);

      // Обновляем анимации через движок CVAL
      if (engineRef.current) {
        engineRef.current.update(0.016); // Примерно 60 кадров в секунду
      }

      // Рендерим сцену
      if (sceneRef.current && cameraRef.current && rendererRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    // Запускаем анимацию
    animate();

    // Очистка при размонтировании
    return () => {
      console.log('Очистка компонента ThreeScene');
      
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      
      if (mountRef.current && rendererRef.current) {
        try {
          mountRef.current.removeChild(rendererRef.current.domElement);
        } catch (e) {
          console.error('Ошибка при удалении canvas:', e);
        }
      }
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  }, [width, height]);

  // Интерпретируем код CVAL при его изменении
  useEffect(() => {
    if (!engineRef.current || !sceneRef.current || !code) return;

    try {
      console.log('Интерпретируем CVAL код:', code);
      console.log('Текущий движок CVAL:', engineRef.current);
      const result = engineRef.current.interpret(code);
      console.log('Результат интерпретации:', result);
      
      if (result && result.scene) {
        console.log('Получена сцена из интерпретатора:', result.scene);
        console.log('Количество объектов в сцене:', result.scene.children.length);
        
        if (sceneRef.current) {
          // Сохраняем служебные объекты
          const gridHelper = sceneRef.current.children.find(obj => obj instanceof THREE.GridHelper);
          const axesHelper = sceneRef.current.children.find(obj => obj instanceof THREE.AxesHelper);
          const ambientLight = sceneRef.current.children.find(obj => obj instanceof THREE.AmbientLight);
          const directionalLight = sceneRef.current.children.find(obj => obj instanceof THREE.DirectionalLight);
          
          // Удаляем все объекты, кроме служебных
          const objectsToRemove = [];
          for (let i = sceneRef.current.children.length - 1; i >= 0; i--) {
            const object = sceneRef.current.children[i];
            if (!(object instanceof THREE.GridHelper) && 
                !(object instanceof THREE.AxesHelper) && 
                !(object instanceof THREE.AmbientLight) && 
                !(object instanceof THREE.DirectionalLight)) {
              objectsToRemove.push(object);
            }
          }
          
          // Удаляем все неслужебные объекты
          objectsToRemove.forEach(obj => {
            sceneRef.current?.remove(obj);
          });
          
          // Добавляем объекты из интерпретированной сцены
          if (result.scene && result.scene.children && result.scene.children.length > 0) {
            // Создаем копию массива, чтобы избежать проблем с изменением во время итерации
            const objectsToTransfer = [...result.scene.children];
            
            console.log('Объекты для переноса:', objectsToTransfer.length);
            
            objectsToTransfer.forEach(object => {
              if (!(object instanceof THREE.GridHelper) && 
                  !(object instanceof THREE.AxesHelper) && 
                  !(object instanceof THREE.AmbientLight) && 
                  !(object instanceof THREE.DirectionalLight)) {
                
                // Обрабатываем материалы для сохранения цвета
                if (object instanceof THREE.Mesh) {
                  // Обработка одиночного материала
                  if (object.material instanceof THREE.MeshStandardMaterial ||
                      object.material instanceof THREE.MeshBasicMaterial ||
                      object.material instanceof THREE.MeshPhongMaterial ||
                      object.material instanceof THREE.MeshLambertMaterial) {
                    // Создаем новый материал с тем же цветом
                    const newMaterial = object.material.clone();
                    // Явно устанавливаем цвет как новый экземпляр
                    const hexColor = object.material.color.getHex();
                    newMaterial.color = new THREE.Color(hexColor);
                    newMaterial.needsUpdate = true;
                    // Заменяем материал
                    object.material = newMaterial;
                  }
                  // Обработка массива материалов
                  else if (Array.isArray(object.material)) {
                    object.material = object.material.map(mat => {
                      if (mat) {
                        const newMat = mat.clone();
                        const hexColor = mat.color.getHex();
                        newMat.color = new THREE.Color(hexColor);
                        newMat.needsUpdate = true;
                        return newMat;
                      }
                      return mat;
                    });
                  }
                }
                
                // Явно сохраняем масштаб
                const scaleVector = new THREE.Vector3(object.scale.x, object.scale.y, object.scale.z);
                
                // Удаляем объект из сцены CVAL и добавляем в нашу сцену
                if (result.scene) {
                  result.scene.remove(object);
                }
                if (sceneRef.current) {
                  sceneRef.current.add(object);
                  
                  // Явно устанавливаем сохраненный масштаб
                  object.scale.set(scaleVector.x, scaleVector.y, scaleVector.z);
                  object.updateMatrix();
                }
              }
            });
          }
          
          console.log('Объекты из CVAL добавлены в сцену:', sceneRef.current.children.length);
        }
      } else {
        // Если сцена не создана, просто логируем ошибку
        console.warn('Не удалось создать сцену из CVAL-кода');
        
        // Обновляем список ошибок, если они есть
        if (result && result.errors && result.errors.length > 0) {
          setParseErrors(result.errors);
          console.error('Ошибки при интерпретации CVAL:', result.errors);
        }
      }
    } catch (error) {
      console.error('Ошибка при интерпретации CVAL:', error);
      setParseErrors([{ message: `Ошибка интерпретации: ${error}`, line: 0, column: 0 }]);
      
      // При ошибке просто логируем её
      console.error('Не удалось интерпретировать CVAL-код');
    }
  }, [code]);

  // Стили для отображения ошибок
  const errorContainerStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(255, 0, 0, 0.7)',
    color: 'white',
    padding: '8px',
    borderRadius: '4px',
    fontFamily: 'monospace',
    fontSize: '12px',
    maxHeight: '100px',
    overflowY: 'auto',
    display: parseErrors.length > 0 ? 'block' : 'none',
    zIndex: 1000
  };

  return (
    <div style={{ position: 'relative', width, height }}>
      <div ref={mountRef} style={{ width, height }} />
      {parseErrors.length > 0 && (
        <div style={errorContainerStyle}>
          <strong>Ошибки:</strong>
          <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
            {parseErrors.map((error, index) => (
              <li key={index}>
                {error.message} {error.line > 0 ? `(строка ${error.line}, столбец ${error.column})` : ''}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
