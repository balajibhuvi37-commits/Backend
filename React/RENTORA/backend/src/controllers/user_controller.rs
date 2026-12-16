use axum::{extract::State, http::StatusCode, Json};

use crate::{
    database::AppState,
    errors::{ApiResponse, AppError},
    middleware::auth::AuthUser,
    models::{
        contact::{ContactMessageResponse, CreateContactRequest},
        user::{UpdateProfileRequest, UserPublic},
    },
    services::user_service,
};

pub async fn get_profile(
    State(state): State<AppState>,
    user: AuthUser,
) -> Result<(StatusCode, Json<ApiResponse<UserPublic>>), AppError> {
    let profile = user_service::get_profile(&state, user.id).await?;
    Ok((StatusCode::OK, Json(ApiResponse::ok(profile))))
}

pub async fn update_profile(
    State(state): State<AppState>,
    user: AuthUser,
    Json(payload): Json<UpdateProfileRequest>,
) -> Result<(StatusCode, Json<ApiResponse<UserPublic>>), AppError> {
    let updated = user_service::update_profile(&state, user.id, payload).await?;
    Ok((
        StatusCode::OK,
        Json(ApiResponse::with_message(
            "Profile updated successfully",
            updated,
        )),
    ))
}

pub async fn submit_contact(
    State(state): State<AppState>,
    Json(payload): Json<CreateContactRequest>,
) -> Result<(StatusCode, Json<ApiResponse<ContactMessageResponse>>), AppError> {
    let saved = user_service::submit_contact_message(&state, payload).await?;
    Ok((
        StatusCode::CREATED,
        Json(ApiResponse::with_message(
            "Thank you for contacting RENTORA. Our Chennai support team will respond shortly.",
            saved,
        )),
    ))
}
