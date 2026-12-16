use axum::{
    extract::{Multipart, State},
    http::StatusCode,
    Json,
};

use crate::{
    database::AppState,
    errors::{ApiResponse, AppError},
    middleware::auth::AuthUser,
    services::upload_service,
};

pub async fn upload_images(
    State(state): State<AppState>,
    _user: AuthUser,
    multipart: Multipart,
) -> Result<(StatusCode, Json<ApiResponse<serde_json::Value>>), AppError> {
    let urls = upload_service::upload_property_images(&state, multipart).await?;
    Ok((
        StatusCode::CREATED,
        Json(ApiResponse::with_message(
            "Images uploaded successfully",
            serde_json::json!({ "urls": urls }),
        )),
    ))
}
