use axum::{routing::get, Router};

use crate::{controllers::property_controller, database::AppState};

pub fn routes() -> Router<AppState> {
    Router::new()
        .route(
            "/",
            get(property_controller::list_properties).post(property_controller::create_property),
        )
        .route("/search", get(property_controller::search_properties))
        .route(
            "/locations",
            get(property_controller::get_popular_locations),
        )
        .route("/owner/me", get(property_controller::get_owner_properties))
        .route(
            "/:id",
            get(property_controller::get_property)
                .put(property_controller::update_property)
                .delete(property_controller::delete_property),
        )
}
