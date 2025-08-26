use pest::Parser;
use pest_derive::Parser;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use thiserror::Error;

#[derive(Parser)]
#[grammar = "parser/scene.pest"]
pub struct CvalParser;

#[derive(Debug, Error)]
pub enum CvalError {
    #[error("Ошибка парсинга: {0}")]
    ParseError(String),
    
    #[error("Ошибка сериализации: {0}")]
    SerializationError(String),
    
    #[error("Ошибка десериализации: {0}")]
    DeserializationError(String),
    
    #[error("Ошибка ввода-вывода: {0}")]
    IoError(#[from] std::io::Error),
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum CvalValue {
    Null,
    Bool(bool),
    Integer(i64),
    Float(f64),
    String(String),
    Array(Vec<CvalValue>),
    Object(HashMap<String, CvalValue>),
    Reference(String),
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CvalScene {
    pub elements: HashMap<String, CvalValue>,
}

impl CvalScene {
    pub fn new() -> Self {
        Self {
            elements: HashMap::new(),
        }
    }
    
    pub fn parse(input: &str) -> Result<Self, CvalError> {
        let _pairs = CvalParser::parse(Rule::scene, input)
            .map_err(|e| CvalError::ParseError(e.to_string()))?;
        
        let scene = CvalScene::new();
        
        // Здесь будет логика парсинга CVAL и построения структуры сцены
        // TODO: Реализовать парсинг элементов сцены
        
        Ok(scene)
    }
    
    pub fn to_binary(&self) -> Result<Vec<u8>, CvalError> {
        bincode::serialize(self)
            .map_err(|e| CvalError::SerializationError(e.to_string()))
    }
    
    pub fn from_binary(data: &[u8]) -> Result<Self, CvalError> {
        bincode::deserialize(data)
            .map_err(|e| CvalError::DeserializationError(e.to_string()))
    }
}

// Вспомогательные функции для парсинга
fn parse_value(pair: pest::iterators::Pair<Rule>) -> Result<CvalValue, CvalError> {
    match pair.as_rule() {
        Rule::string => {
            let inner = pair.into_inner().next().unwrap().as_str();
            Ok(CvalValue::String(inner[1..inner.len()-1].to_string()))
        },
        Rule::integer => {
            let value = pair.as_str().parse::<i64>()
                .map_err(|e| CvalError::ParseError(format!("Ошибка парсинга целого числа: {}", e)))?;
            Ok(CvalValue::Integer(value))
        },
        Rule::float => {
            let value = pair.as_str().parse::<f64>()
                .map_err(|e| CvalError::ParseError(format!("Ошибка парсинга числа с плавающей точкой: {}", e)))?;
            Ok(CvalValue::Float(value))
        },
        Rule::boolean => {
            let value = pair.as_str() == "true";
            Ok(CvalValue::Bool(value))
        },
        Rule::null => Ok(CvalValue::Null),
        Rule::array => {
            let mut values = Vec::new();
            for inner_pair in pair.into_inner() {
                values.push(parse_value(inner_pair)?);
            }
            Ok(CvalValue::Array(values))
        },
        Rule::object => {
            let mut map = HashMap::new();
            for property in pair.into_inner() {
                if property.as_rule() == Rule::property {
                    let mut inner = property.into_inner();
                    let key = inner.next().unwrap().as_str().to_string();
                    let value = parse_value(inner.next().unwrap())?;
                    map.insert(key, value);
                }
            }
            Ok(CvalValue::Object(map))
        },
        Rule::reference => {
            let id = pair.as_str()[1..].to_string(); // Убираем символ '@'
            Ok(CvalValue::Reference(id))
        },
        _ => Err(CvalError::ParseError(format!("Неизвестное правило: {:?}", pair.as_rule())))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    
    #[test]
    fn test_parse_simple_scene() {
        let input = r#"
scene:
  camera:
    position: { x: 0, y: 0, z: 5 }
    target: { x: 0, y: 0, z: 0 }
  
  light:
    type: 'directional'
    color: 'ffffff'
    intensity: 1.0
    
  cube:
    geometry: { type: 'box', width: 1, height: 1, depth: 1 }
    material: { type: 'standard', color: 'ff0000' }
    position: { x: 0, y: 0, z: 0 }
"#;
        
        let result = CvalScene::parse(input);
        assert!(result.is_ok());
    }
}
