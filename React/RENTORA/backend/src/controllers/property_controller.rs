use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Json,
};

use crate::{
    database::AppState,
    errors::{ApiResponse, AppError},
    middleware::auth::{OptionalAuthUser, OwnerUser},
    models::property::{
        CreatePropertyRequest, LocationSummary, PaginatedPropertiesResponse,
        PropertyDetailResponse, PropertyQueryParams, PropertyResponse, UpdatePropertyRequest,
    },
    services::property_service,
};

pub async fn list_properties(
    State(state): State<AppState>,
    OptionalAuthUser(user): OptionalAuthUser,
    Query(params): Query<PropertyQueryParams>,
) -> Result<(StatusCode, Json<ApiResponse<PaginatedPropertiesResponse>>), AppError> {
    let user_id = user.map(|u| u.id);
    let res = property_service::list_or_search_properties(&state, params, user_id).await?;
    Ok((StatusCode::OK, Json(ApiResponse::ok(res))))
}

pub async fn search_properties(
    State(state): State<AppState>,
    OptionalAuthUser(user): OptionalAuthUser,
    Query(params): Query<PropertyQueryParams>,
) -> Result<(StatusCode, Json<ApiResponse<PaginatedPropertiesResponse>>), AppError> {
    let user_id = user.map(|u| u.id);
    let res = property_service::list_or_search_properties(&state, params, user_id).await?;
    Ok((StatusCode::OK, Json(ApiResponse::ok(res))))
}

pub async fn get_owner_properties(
    State(state): State<AppState>,
    OwnerUser(owner): OwnerUser,
    Query(mut params): Query<PropertyQueryParams>,
) -> Result<(StatusCode, Json<ApiResponse<PaginatedPropertiesResponse>>), AppError> {
    params.owner_id = Some(owner.id.to_hex());
    if params.availability_status.is_none() {
        params.availability_status = Some("all".to_string());
    }
    let res = property_service::list_or_search_properties(&state, params, Some(owner.id)).await?;
    Ok((StatusCode::OK, Json(ApiResponse::ok(res))))
}

pub async fn get_property(
    State(state): State<AppState>,
    OptionalAuthUser(user): OptionalAuthUser,
    Path(id): Path<String>,
) -> Result<(StatusCode, Json<ApiResponse<PropertyDetailResponse>>), AppError> {
    let user_id = user.map(|u| u.id);
    let res = property_service::get_property_detail(&state, &id, user_id).await?;
    Ok((StatusCode::OK, Json(ApiResponse::ok(res))))
}

pub async fn create_property(
    State(state): State<AppState>,
    OwnerUser(owner): OwnerUser,
    Json(payload): Json<CreatePropertyRequest>,
) -> Result<(StatusCode, Json<ApiResponse<PropertyResponse>>), AppError> {
    let res = property_service::create_property(&state, owner.id, payload).await?;
    Ok((
        StatusCode::CREATED,
        Json(ApiResponse::with_message(
            "Property published successfully",
            res,
        )),
    ))
}

pub async fn update_property(
    State(state): State<AppState>,
    OwnerUser(owner): OwnerUser,
    Path(id): Path<String>,
    Json(payload): Json<UpdatePropertyRequest>,
) -> Result<(StatusCode, Json<ApiResponse<PropertyResponse>>), AppError> {
    let res = property_service::update_property(&state, &id, owner.id, payload).await?;
    Ok((
        StatusCode::OK,
        Json(ApiResponse::with_message(
            "Property updated successfully",
            res,
        )),
    ))
}

pub async fn delete_property(
    State(state): State<AppState>,
    OwnerUser(owner): OwnerUser,
    Path(id): Path<String>,
) -> Result<(StatusCode, Json<ApiResponse<serde_json::Value>>), AppError> {
    property_service::delete_property(&state, &id, owner.id).await?;
    Ok((
        StatusCode::OK,
        Json(ApiResponse::with_message(
            "Property deleted successfully",
            serde_json::json!({ "deleted": true }),
        )),
    ))
}

pub async fn get_popular_locations(
    State(state): State<AppState>,
) -> Result<(StatusCode, Json<ApiResponse<Vec<LocationSummary>>>), AppError> {
    let res = property_service::get_popular_locations(&state).await?;
    Ok((StatusCode::OK, Json(ApiResponse::ok(res))))
}
