use axum::{
    async_trait,
    extract::FromRequestParts,
    http::{header::AUTHORIZATION, request::Parts},
};
use mongodb::bson::{doc, oid::ObjectId};

use crate::{
    auth::verify_jwt,
    database::AppState,
    errors::AppError,
    models::user::{UserDocument, UserRole},
};

#[derive(Debug, Clone)]
pub struct AuthUser {
    pub id: ObjectId,
    pub email: String,
    pub role: UserRole,
    pub full_name: String,
    pub phone: String,
}

#[derive(Debug, Clone)]
pub struct OwnerUser(pub AuthUser);

#[derive(Debug, Clone)]
pub struct OptionalAuthUser(pub Option<AuthUser>);

fn extract_bearer_token(parts: &Parts) -> Option<&str> {
    parts
        .headers
        .get(AUTHORIZATION)
        .and_then(|v| v.to_str().ok())
        .and_then(|s| s.strip_prefix("Bearer ").or_else(|| s.strip_prefix("bearer ")))
        .map(str::trim)
        .filter(|t| !t.is_empty())
}

async fn resolve_user_from_token(token: &str, state: &AppState) -> Result<AuthUser, AppError> {
    let claims = verify_jwt(token, &state.config.jwt_secret)?;
    let user_id = ObjectId::parse_str(&claims.sub)
        .map_err(|_| AppError::Unauthorized("Invalid user identifier in token".to_string()))?;

    let users = state.db.collection::<UserDocument>("users");
    let user = users
        .find_one(doc! { "_id": user_id })
        .await?
        .ok_or_else(|| AppError::Unauthorized("Account no longer exists".to_string()))?;

    Ok(AuthUser {
        id: user_id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
        phone: user.phone,
    })
}

#[async_trait]
impl FromRequestParts<AppState> for AuthUser {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let token = extract_bearer_token(parts).ok_or_else(|| {
            AppError::Unauthorized("Authentication required. Please sign in.".to_string())
        })?;
        resolve_user_from_token(token, state).await
    }
}

#[async_trait]
impl FromRequestParts<AppState> for OwnerUser {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let user = AuthUser::from_request_parts(parts, state).await?;
        if user.role != UserRole::Owner {
            return Err(AppError::Forbidden(
                "Only property owners are authorized to perform this action".to_string(),
            ));
        }
        Ok(OwnerUser(user))
    }
}

#[async_trait]
impl FromRequestParts<AppState> for OptionalAuthUser {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        match extract_bearer_token(parts) {
            Some(token) => match resolve_user_from_token(token, state).await {
                Ok(user) => Ok(OptionalAuthUser(Some(user))),
                Err(_) => Ok(OptionalAuthUser(None)),
            },
            None => Ok(OptionalAuthUser(None)),
        }
    }
}
