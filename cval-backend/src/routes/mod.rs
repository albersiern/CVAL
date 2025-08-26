pub mod cval_files;

use rocket::http::Status;
use rocket::Request;
use rocket::serde::json::{json, Value};

#[catch(404)]
pub fn not_found(_: &Request<'_>) -> Value {
    json!({
        "status": "error",
        "message": "Resource not found"
    })
}

#[catch(500)]
pub fn internal_error(_: &Request<'_>) -> Value {
    json!({
        "status": "error",
        "message": "Internal server error"
    })
}

#[catch(422)]
pub fn unprocessable_entity(_: &Request<'_>) -> Value {
    json!({
        "status": "error",
        "message": "Unprocessable entity"
    })
}

#[catch(default)]
pub fn default_catcher(status: Status, _: &Request<'_>) -> Value {
    json!({
        "status": "error",
        "message": format!("Error: {}", status)
    })
}
