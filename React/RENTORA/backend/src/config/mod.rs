use std::env;

#[derive(Clone, Debug)]
pub struct AppConfig {
    pub host: String,
    pub port: u16,
    pub mongodb_uri: String,
    pub mongodb_db_name: String,
    pub jwt_secret: String,
    pub jwt_expires_in_hours: i64,
    pub cors_origins: Vec<String>,
    pub upload_dir: String,
    pub max_upload_size_bytes: usize,
}

impl AppConfig {
    pub fn from_env() -> Result<Self, String> {
        dotenvy::dotenv().ok();

        let host = env::var("HOST").unwrap_or_else(|_| "0.0.0.0".to_string());
        let port = env::var("PORT")
            .unwrap_or_else(|_| "8080".to_string())
            .parse::<u16>()
            .map_err(|_| "PORT must be a valid u16 port number".to_string())?;

        let mongodb_uri = env::var("MONGODB_URI")
            .unwrap_or_else(|_| "mongodb://127.0.0.1:27017".to_string());
        let mongodb_db_name = env::var("MONGODB_DB_NAME")
            .unwrap_or_else(|_| "rentora".to_string());

        let jwt_secret = env::var("JWT_SECRET")
            .map_err(|_| "JWT_SECRET environment variable must be set".to_string())?;
        if jwt_secret.trim().len() < 16 {
            return Err("JWT_SECRET must be at least 16 characters long".to_string());
        }

        let jwt_expires_in_hours = env::var("JWT_EXPIRES_IN_HOURS")
            .unwrap_or_else(|_| "168".to_string())
            .parse::<i64>()
            .unwrap_or(168);

        let cors_origins_raw = env::var("CORS_ORIGINS")
            .unwrap_or_else(|_| "http://localhost:5173,http://127.0.0.1:5173".to_string());
        let cors_origins = cors_origins_raw
            .split(',')
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
            .collect();

        let upload_dir = env::var("UPLOAD_DIR").unwrap_or_else(|_| "./uploads".to_string());
        let max_upload_size_mb = env::var("MAX_UPLOAD_SIZE_MB")
            .unwrap_or_else(|_| "5".to_string())
            .parse::<usize>()
            .unwrap_or(5);

        Ok(Self {
            host,
            port,
            mongodb_uri,
            mongodb_db_name,
            jwt_secret,
            jwt_expires_in_hours,
            cors_origins,
            upload_dir,
            max_upload_size_bytes: max_upload_size_mb * 1024 * 1024,
        })
    }
}
