use axum::{extract::State, http::StatusCode, Json};

use crate::{
    database::AppState,
    errors::{ApiResponse, AppError},
    middleware::auth::AuthUser,
    models::user::{AuthResponse, LoginRequest, RegisterRequest, UserPublic},
    services::auth_service,
};

pub async fn register(
    State(state): State<AppState>,
    Json(payload): Json<RegisterRequest>,
) -> Result<(StatusCode, Json<ApiResponse<AuthResponse>>), AppError> {
    let data = auth_service::register(&state, payload).await?;
    Ok((
        StatusCode::CREATED,
        Json(ApiResponse::with_message("Account created successfully", data)),
    ))
}

pub async fn login(
    State(state): State<AppState>,
    Json(payload): Json<LoginRequest>,
) -> Result<(StatusCode, Json<ApiResponse<AuthResponse>>), AppError> {
    let data = auth_service::login(&state, payload).await?;
    Ok((
        StatusCode::OK,
        Json(ApiResponse::with_message("Signed in successfully", data)),
    ))
}

pub async fn me(
    State(state): State<AppState>,
    user: AuthUser,
) -> Result<(StatusCode, Json<ApiResponse<UserPublic>>), AppError> {
    let profile = auth_service::get_me(&state, user.id).await?;
    Ok((StatusCode::OK, Json(ApiResponse::ok(profile))))
}
