use axum::{
    routing::{get, post},
    Router,
};

use crate::{controllers::user_controller, database::AppState};

pub fn routes() -> Router<AppState> {
    Router::new()
        .route(
            "/users/profile",
            get(user_controller::get_profile).put(user_controller::update_profile),
        )
        .route("/contact", post(user_controller::submit_contact))
}
