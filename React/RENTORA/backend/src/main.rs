mod auth;
mod config;
mod controllers;
mod database;
mod errors;
mod middleware;
mod models;
mod routes;
mod services;

use std::{net::SocketAddr, sync::Arc};

use axum::{
    http::{header, HeaderValue, Method},
    Router,
};
use tokio::fs;
use tower_http::{
    cors::CorsLayer,
    services::ServeDir,
    trace::TraceLayer,
};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

use crate::{
    config::AppConfig,
    database::{connect_database, AppState},
};

#[tokio::main]
async fn main() {
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "rentora_backend=debug,tower_http=info".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    let config = match AppConfig::from_env() {
        Ok(cfg) => Arc::new(cfg),
        Err(err) => {
            tracing::error!("Configuration error: {}", err);
            std::process::exit(1);
        }
    };

    if let Err(err) = fs::create_dir_all(&config.upload_dir).await {
        tracing::error!("Failed to create upload directory: {}", err);
        std::process::exit(1);
    }

    let db = match connect_database(&config).await {
        Ok(database) => database,
        Err(err) => {
            tracing::error!("Failed to connect to MongoDB: {}", err);
            std::process::exit(1);
        }
    };

    let allowed_origins: Vec<HeaderValue> = config
        .cors_origins
        .iter()
        .filter_map(|origin| origin.parse::<HeaderValue>().ok())
        .collect();

    let cors = CorsLayer::new()
        .allow_origin(allowed_origins)
        .allow_methods([
            Method::GET,
            Method::POST,
            Method::PUT,
            Method::PATCH,
            Method::DELETE,
            Method::OPTIONS,
        ])
        .allow_headers([header::CONTENT_TYPE, header::AUTHORIZATION, header::ACCEPT]);

    let upload_service = ServeDir::new(&config.upload_dir);
    let addr: SocketAddr = format!("{}:{}", config.host, config.port)
        .parse()
        .expect("Invalid HOST:PORT socket address");

    let state = AppState {
        db,
        config: Arc::clone(&config),
    };

    let app = Router::new()
        .nest("/api", routes::api_router())
        .nest_service("/uploads", upload_service)
        .layer(TraceLayer::new_for_http())
        .layer(cors)
        .with_state(state);

    tracing::info!("RENTORA backend listening on http://{}", addr);

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("Failed to bind TCP listener");

    axum::serve(listener, app)
        .await
        .expect("RENTORA server exited unexpectedly");
}
