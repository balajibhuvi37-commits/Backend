use axum::{extract::DefaultBodyLimit, routing::post, Router};

use crate::{controllers::upload_controller, database::AppState};

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/", post(upload_controller::upload_images))
        .layer(DefaultBodyLimit::max(60 * 1024 * 1024))
}
