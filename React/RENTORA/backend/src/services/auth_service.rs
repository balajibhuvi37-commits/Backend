use mongodb::bson::{doc, oid::ObjectId, DateTime as BsonDateTime};
use regex::Regex;

use crate::{
    auth::{create_jwt, hash_password, verify_password},
    database::AppState,
    errors::AppError,
    models::user::{
        AuthResponse, LoginRequest, RegisterRequest, UserDocument, UserPublic, UserRole,
    },
};

pub fn validate_email(email: &str) -> bool {
    let re = Regex::new(r"^[^\s@]+@[^\s@]+\.[^\s@]+$").unwrap();
    re.is_match(email.trim())
}

pub fn validate_phone(phone: &str) -> bool {
    let digits: String = phone.chars().filter(|c| c.is_ascii_digit()).collect();
    digits.len() >= 10 && digits.len() <= 15
}

pub async fn register(state: &AppState, payload: RegisterRequest) -> Result<AuthResponse, AppError> {
    let mut errors = Vec::new();

    let full_name = payload.full_name.trim().to_string();
    if full_name.len() < 2 || full_name.len() > 100 {
        errors.push("Full name must be between 2 and 100 characters".to_string());
    }

    let email = payload.email.trim().to_lowercase();
    if !validate_email(&email) {
        errors.push("Please provide a valid email address".to_string());
    }

    let phone = payload.phone.trim().to_string();
    if !validate_phone(&phone) {
        errors.push("Please provide a valid phone number (10 to 15 digits)".to_string());
    }

    if payload.password.len() < 8 {
        errors.push("Password must be at least 8 characters long".to_string());
    }
    if payload.password != payload.confirm_password {
        errors.push("Passwords do not match".to_string());
    }

    let role = UserRole::from_str_checked(&payload.role).ok_or_else(|| {
        AppError::Validation(vec!["Role must be either 'tenant' or 'owner'".to_string()])
    })?;

    if !errors.is_empty() {
        return Err(AppError::Validation(errors));
    }

    let users = state.db.collection::<UserDocument>("users");
    if users
        .find_one(doc! { "email": &email })
        .await?
        .is_some()
    {
        return Err(AppError::Conflict(
            "An account with this email already exists".to_string(),
        ));
    }

    let password_hash = hash_password(&payload.password)?;
    let now = BsonDateTime::now();
    let new_user = UserDocument {
        id: None,
        full_name,
        email: email.clone(),
        phone,
        password_hash,
        role: role.clone(),
        city: Some("Chennai".to_string()),
        bio: None,
        email_notifications: true,
        created_at: now,
        updated_at: now,
    };

    let insert_res = users.insert_one(&new_user).await.map_err(|e| {
        let msg = e.to_string();
        if msg.contains("E11000") {
            AppError::Conflict("An account with this email already exists".to_string())
        } else {
            AppError::from(e)
        }
    })?;

    let inserted_id = insert_res
        .inserted_id
        .as_object_id()
        .ok_or_else(|| AppError::Internal("Failed to obtain created user ID".to_string()))?;

    let mut created_doc = new_user;
    created_doc.id = Some(inserted_id);

    let token = create_jwt(
        &inserted_id.to_hex(),
        &email,
        role.as_str(),
        &state.config.jwt_secret,
        state.config.jwt_expires_in_hours,
    )?;

    Ok(AuthResponse {
        token,
        user: UserPublic::from(created_doc),
    })
}

pub async fn login(state: &AppState, payload: LoginRequest) -> Result<AuthResponse, AppError> {
    let email = payload.email.trim().to_lowercase();
    if email.is_empty() || payload.password.is_empty() {
        return Err(AppError::BadRequest(
            "Email and password are required".to_string(),
        ));
    }

    let users = state.db.collection::<UserDocument>("users");
    let user = users
        .find_one(doc! { "email": &email })
        .await?
        .ok_or_else(|| AppError::Unauthorized("Invalid email or password".to_string()))?;

    let is_valid = verify_password(&payload.password, &user.password_hash)?;
    if !is_valid {
        return Err(AppError::Unauthorized(
            "Invalid email or password".to_string(),
        ));
    }

    let user_id = user
        .id
        .ok_or_else(|| AppError::Internal("User document missing ObjectId".to_string()))?;

    let token = create_jwt(
        &user_id.to_hex(),
        &user.email,
        user.role.as_str(),
        &state.config.jwt_secret,
        state.config.jwt_expires_in_hours,
    )?;

    Ok(AuthResponse {
        token,
        user: UserPublic::from(user),
    })
}

pub async fn get_me(state: &AppState, user_id: ObjectId) -> Result<UserPublic, AppError> {
    let users = state.db.collection::<UserDocument>("users");
    let user = users
        .find_one(doc! { "_id": user_id })
        .await?
        .ok_or_else(|| AppError::NotFound("User not found".to_string()))?;

    Ok(UserPublic::from(user))
}
