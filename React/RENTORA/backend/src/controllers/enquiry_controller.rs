use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};

use crate::{
    database::AppState,
    errors::{ApiResponse, AppError},
    middleware::auth::{AuthUser, OwnerUser},
    models::enquiry::{CreateEnquiryRequest, EnquiryResponse, UpdateEnquiryStatusRequest},
    services::enquiry_service,
};

pub async fn create_enquiry(
    State(state): State<AppState>,
    user: AuthUser,
    Json(payload): Json<CreateEnquiryRequest>,
) -> Result<(StatusCode, Json<ApiResponse<EnquiryResponse>>), AppError> {
    let res = enquiry_service::create_enquiry(&state, &user, payload).await?;
    Ok((
        StatusCode::CREATED,
        Json(ApiResponse::with_message(
            "Your enquiry has been sent to the property owner",
            res,
        )),
    ))
}

pub async fn get_my_enquiries(
    State(state): State<AppState>,
    user: AuthUser,
) -> Result<(StatusCode, Json<ApiResponse<Vec<EnquiryResponse>>>), AppError> {
    let items = enquiry_service::get_tenant_enquiries(&state, user.id).await?;
    Ok((StatusCode::OK, Json(ApiResponse::ok(items))))
}

pub async fn get_owner_enquiries(
    State(state): State<AppState>,
    OwnerUser(owner): OwnerUser,
) -> Result<(StatusCode, Json<ApiResponse<Vec<EnquiryResponse>>>), AppError> {
    let items = enquiry_service::get_owner_enquiries(&state, owner.id).await?;
    Ok((StatusCode::OK, Json(ApiResponse::ok(items))))
}

pub async fn update_enquiry_status(
    State(state): State<AppState>,
    OwnerUser(owner): OwnerUser,
    Path(id): Path<String>,
    Json(payload): Json<UpdateEnquiryStatusRequest>,
) -> Result<(StatusCode, Json<ApiResponse<EnquiryResponse>>), AppError> {
    let res = enquiry_service::update_enquiry_status(&state, &id, owner.id, payload).await?;
    Ok((
        StatusCode::OK,
        Json(ApiResponse::with_message("Enquiry status updated", res)),
    ))
}
