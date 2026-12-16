use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};

use crate::{
    database::AppState,
    errors::{ApiResponse, AppError},
    middleware::auth::AuthUser,
    models::favorite::FavoriteItemResponse,
    services::favorite_service,
};

pub async fn add_favorite(
    State(state): State<AppState>,
    user: AuthUser,
    Path(property_id): Path<String>,
) -> Result<(StatusCode, Json<ApiResponse<serde_json::Value>>), AppError> {
    let fav_id = favorite_service::add_favorite(&state, user.id, &property_id).await?;
    Ok((
        StatusCode::CREATED,
        Json(ApiResponse::with_message(
            "Saved to favorites",
            serde_json::json!({ "id": fav_id, "property_id": property_id }),
        )),
    ))
}

pub async fn list_favorites(
    State(state): State<AppState>,
    user: AuthUser,
) -> Result<(StatusCode, Json<ApiResponse<Vec<FavoriteItemResponse>>>), AppError> {
    let items = favorite_service::list_favorites(&state, user.id).await?;
    Ok((StatusCode::OK, Json(ApiResponse::ok(items))))
}

pub async fn remove_favorite(
    State(state): State<AppState>,
    user: AuthUser,
    Path(property_id): Path<String>,
) -> Result<(StatusCode, Json<ApiResponse<serde_json::Value>>), AppError> {
    favorite_service::remove_favorite(&state, user.id, &property_id).await?;
    Ok((
        StatusCode::OK,
        Json(ApiResponse::with_message(
            "Removed from favorites",
            serde_json::json!({ "removed": true }),
        )),
    ))
}
