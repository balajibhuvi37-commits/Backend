use axum::{
    routing::{get, post},
    Router,
};

use crate::{controllers::auth_controller, database::AppState};

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/register", post(auth_controller::register))
        .route("/login", post(auth_controller::login))
        .route("/me", get(auth_controller::me))
}
