use mongodb::bson::{doc, oid::ObjectId, DateTime as BsonDateTime};

use crate::{
    auth::{hash_password, verify_password},
    database::AppState,
    errors::AppError,
    models::{
        contact::{ContactMessageDocument, ContactMessageResponse, CreateContactRequest},
        user::{UpdateProfileRequest, UserDocument, UserPublic},
    },
    services::auth_service::{validate_email, validate_phone},
};

pub async fn get_profile(state: &AppState, user_id: ObjectId) -> Result<UserPublic, AppError> {
    let users = state.db.collection::<UserDocument>("users");
    let user = users
        .find_one(doc! { "_id": user_id })
        .await?
        .ok_or_else(|| AppError::NotFound("User profile not found".to_string()))?;
    Ok(UserPublic::from(user))
}

pub async fn update_profile(
    state: &AppState,
    user_id: ObjectId,
    payload: UpdateProfileRequest,
) -> Result<UserPublic, AppError> {
    let users = state.db.collection::<UserDocument>("users");
    let existing = users
        .find_one(doc! { "_id": user_id })
        .await?
        .ok_or_else(|| AppError::NotFound("User profile not found".to_string()))?;

    let mut set_doc = doc! { "updated_at": BsonDateTime::now() };
    let mut errors = Vec::new();

    if let Some(name) = payload.full_name {
        let trimmed = name.trim().to_string();
        if trimmed.len() < 2 || trimmed.len() > 100 {
            errors.push("Full name must be between 2 and 100 characters".to_string());
        } else {
            set_doc.insert("full_name", trimmed);
        }
    }

    if let Some(phone) = payload.phone {
        let trimmed = phone.trim().to_string();
        if !validate_phone(&trimmed) {
            errors.push("Please provide a valid phone number".to_string());
        } else {
            set_doc.insert("phone", trimmed);
        }
    }

    if let Some(city) = payload.city {
        let trimmed = city.trim().to_string();
        if trimmed.is_empty() {
            set_doc.insert("city", "Chennai");
        } else {
            set_doc.insert("city", trimmed);
        }
    }

    if let Some(bio) = payload.bio {
        let trimmed = bio.trim().to_string();
        if trimmed.len() > 500 {
            errors.push("Bio cannot exceed 500 characters".to_string());
        } else {
            set_doc.insert("bio", trimmed);
        }
    }

    if let Some(notif) = payload.email_notifications {
        set_doc.insert("email_notifications", notif);
    }

    if let Some(new_pw) = payload.new_password {
        if !new_pw.is_empty() {
            let current_pw = payload.current_password.unwrap_or_default();
            if current_pw.is_empty() {
                errors.push("Current password is required to set a new password".to_string());
            } else if !verify_password(&current_pw, &existing.password_hash)? {
                errors.push("Current password is incorrect".to_string());
            } else if new_pw.len() < 8 {
                errors.push("New password must be at least 8 characters long".to_string());
            } else {
                let new_hash = hash_password(&new_pw)?;
                set_doc.insert("password_hash", new_hash);
            }
        }
    }

    if !errors.is_empty() {
        return Err(AppError::Validation(errors));
    }

    users
        .update_one(doc! { "_id": user_id }, doc! { "$set": set_doc })
        .await?;

    get_profile(state, user_id).await
}

pub async fn submit_contact_message(
    state: &AppState,
    payload: CreateContactRequest,
) -> Result<ContactMessageResponse, AppError> {
    let mut errors = Vec::new();
    let name = payload.name.trim().to_string();
    let email = payload.email.trim().to_lowercase();
    let subject = payload.subject.trim().to_string();
    let message = payload.message.trim().to_string();

    if name.len() < 2 {
        errors.push("Name must be at least 2 characters".to_string());
    }
    if !validate_email(&email) {
        errors.push("Please provide a valid email address".to_string());
    }
    if subject.len() < 3 {
        errors.push("Subject must be at least 3 characters".to_string());
    }
    if message.len() < 10 {
        errors.push("Message must be at least 10 characters".to_string());
    }

    if !errors.is_empty() {
        return Err(AppError::Validation(errors));
    }

    let doc_to_insert = ContactMessageDocument {
        id: None,
        name,
        email,
        phone: payload.phone.map(|p| p.trim().to_string()).filter(|p| !p.is_empty()),
        subject,
        message,
        created_at: BsonDateTime::now(),
    };

    let contacts = state
        .db
        .collection::<ContactMessageDocument>("contact_messages");
    let res = contacts.insert_one(&doc_to_insert).await?;

    let mut saved = doc_to_insert;
    saved.id = res.inserted_id.as_object_id();

    Ok(ContactMessageResponse::from(saved))
}
