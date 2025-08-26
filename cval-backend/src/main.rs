#[macro_use]
extern crate rocket;

mod db;
mod models;
mod routes;
mod schema;

use dotenv::dotenv;
use rocket::fs::{FileServer, relative};
use rocket_cors::{AllowedOrigins, AllowedHeaders};

#[launch]
async fn rocket() -> _ {
    dotenv().ok();
    env_logger::init();
    
    // Создаем директорию для базы данных
    std::fs::create_dir_all("data").expect("Failed to create data directory");
    
    // Настройка CORS
    let allowed_origins = AllowedOrigins::all();
    let cors = rocket_cors::CorsOptions {
        allowed_origins,
        allowed_methods: vec!["GET", "POST", "PUT", "DELETE", "OPTIONS"].into_iter().map(|s| s.parse().unwrap()).collect(),
        allowed_headers: AllowedHeaders::all(),
        allow_credentials: true,
        ..Default::default()
    }
    .to_cors().unwrap();

    // Создание пула соединений с базой данных
    let db_pool = db::establish_connection_pool();
    
    // Запускаем миграции
    let mut conn = db_pool.get().expect("Failed to get DB connection");
    db::run_migrations(&mut conn);
    
    rocket::build()
        .manage(db_pool)
        .mount("/", FileServer::from(relative!("static")))
        .mount(
            "/api",
            routes![
                routes::cval_files::list,
                routes::cval_files::get,
                routes::cval_files::create,
                routes::cval_files::update,
                routes::cval_files::delete,
                routes::cval_files::options_list,
                routes::cval_files::options_item
            ],
        )
        .register(
            "/",
            catchers![
                routes::not_found,
                routes::internal_error,
                routes::unprocessable_entity,
                routes::default_catcher
            ],
        )
        .attach(cors)
}
