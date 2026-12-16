pub mod auth;
pub mod enquiries;
pub mod favorites;
pub mod properties;
pub mod uploads;
pub mod users;

use axum::{routing::get, Json, Router};

use crate::{database::AppState, errors::ApiResponse};

async fn health_check() -> Json<ApiResponse<serde_json::Value>> {
    Json(ApiResponse::ok(serde_json::json!({
        "service": "RENTORA API",
        "status": "healthy"
    })))
}

pub fn api_router() -> Router<AppState> {
    Router::new()
        .route("/health", get(health_check))
        .nest("/auth", auth::routes())
        .nest("/properties", properties::routes())
        .nest("/favorites", favorites::routes())
        .nest("/", enquiries::routes())
        .nest("/", users::routes())
        .nest("/uploads", uploads::routes())
}
