use axum::{
    routing::{get, patch},
    Router,
};

use crate::{controllers::enquiry_controller, database::AppState};

pub fn routes() -> Router<AppState> {
    Router::new()
        .route(
            "/enquiries",
            get(enquiry_controller::get_my_enquiries).post(enquiry_controller::create_enquiry),
        )
        .route(
            "/owner/enquiries",
            get(enquiry_controller::get_owner_enquiries),
        )
        .route(
            "/owner/enquiries/:id",
            patch(enquiry_controller::update_enquiry_status),
        )
}
