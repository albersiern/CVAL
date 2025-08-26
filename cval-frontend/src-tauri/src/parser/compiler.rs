use super::parser::{CvalScene, CvalError};
use std::fs;
use std::path::Path;

pub struct CvalCompiler;

impl CvalCompiler {
    /// Компилирует CVAL-код в бинарный формат и сохраняет в файл с расширением .cval
    pub fn compile_to_file(input: &str, output_path: &Path) -> Result<(), CvalError> {
        // Парсим CVAL-код
        let scene = CvalScene::parse(input)?;
        
        // Сериализуем сцену в бинарный формат
        let binary_data = scene.to_binary()?;
        
        // Записываем бинарные данные в файл
        fs::write(output_path, binary_data)?;
        
        Ok(())
    }
    
    /// Компилирует CVAL-код в бинарный формат
    pub fn compile_to_binary(input: &str) -> Result<Vec<u8>, CvalError> {
        let scene = CvalScene::parse(input)?;
        scene.to_binary()
    }
    
    /// Загружает бинарный файл .cval и преобразует его в структуру сцены
    pub fn load_from_file(file_path: &Path) -> Result<CvalScene, CvalError> {
        let binary_data = fs::read(file_path)?;
        CvalScene::from_binary(&binary_data)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::path::PathBuf;
    use tempfile::tempdir;
    
    #[test]
    fn test_compile_and_load() {
        let input = r#"
scene:
  camera:
    position: { x: 0, y: 0, z: 5 }
    target: { x: 0, y: 0, z: 0 }
  
  light:
    type: 'directional'
    color: 'ffffff'
    intensity: 1.0
"#;
        
        // Создаем временную директорию для теста
        let dir = tempdir().unwrap();
        let file_path = dir.path().join("test_scene.cval");
        
        // Компилируем и сохраняем
        let compile_result = CvalCompiler::compile_to_file(input, &file_path);
        assert!(compile_result.is_ok());
        
        // Загружаем и проверяем
        let load_result = CvalCompiler::load_from_file(&file_path);
        assert!(load_result.is_ok());
    }
}
