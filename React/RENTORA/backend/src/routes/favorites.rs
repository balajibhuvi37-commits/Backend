use axum::{
    routing::{get, post},
    Router,
};

use crate::{controllers::favorite_controller, database::AppState};

pub fn routes() -> Router<AppState> {
    Router::new().route("/", get(favorite_controller::list_favorites)).route(
        "/:property_id",
        post(favorite_controller::add_favorite).delete(favorite_controller::remove_favorite),
    )
}
