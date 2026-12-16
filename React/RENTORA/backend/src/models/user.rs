use chrono::{DateTime, Utc};
use mongodb::bson::{oid::ObjectId, DateTime as BsonDateTime};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum UserRole {
    Tenant,
    Owner,
}

impl UserRole {
    pub fn as_str(&self) -> &'static str {
        match self {
            UserRole::Tenant => "tenant",
            UserRole::Owner => "owner",
        }
    }

    pub fn from_str_checked(val: &str) -> Option<Self> {
        match val.trim().to_lowercase().as_str() {
            "tenant" => Some(UserRole::Tenant),
            "owner" => Some(UserRole::Owner),
            _ => None,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UserDocument {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    pub id: Option<ObjectId>,
    pub full_name: String,
    pub email: String,
    pub phone: String,
    pub password_hash: String,
    pub role: UserRole,
    #[serde(default)]
    pub city: Option<String>,
    #[serde(default)]
    pub bio: Option<String>,
    #[serde(default)]
    pub email_notifications: bool,
    pub created_at: BsonDateTime,
    pub updated_at: BsonDateTime,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UserPublic {
    pub id: String,
    pub full_name: String,
    pub email: String,
    pub phone: String,
    pub role: UserRole,
    pub city: Option<String>,
    pub bio: Option<String>,
    pub email_notifications: bool,
    pub created_at: String,
}

impl From<UserDocument> for UserPublic {
    fn from(doc: UserDocument) -> Self {
        let created: DateTime<Utc> = doc.created_at.to_system_time().into();
        Self {
            id: doc.id.map(|oid| oid.to_hex()).unwrap_or_default(),
            full_name: doc.full_name,
            email: doc.email,
            phone: doc.phone,
            role: doc.role,
            city: doc.city,
            bio: doc.bio,
            email_notifications: doc.email_notifications,
            created_at: created.to_rfc3339(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OwnerContact {
    pub id: String,
    pub full_name: String,
    pub email: String,
    pub phone: String,
}

#[derive(Debug, Deserialize)]
pub struct RegisterRequest {
    pub full_name: String,
    pub email: String,
    pub phone: String,
    pub password: String,
    pub confirm_password: String,
    pub role: String,
}

#[derive(Debug, Deserialize)]
pub struct LoginRequest {
    pub email: String,
    pub password: String,
}

#[derive(Debug, Deserialize)]
pub struct UpdateProfileRequest {
    pub full_name: Option<String>,
    pub phone: Option<String>,
    pub city: Option<String>,
    pub bio: Option<String>,
    pub email_notifications: Option<bool>,
    pub current_password: Option<String>,
    pub new_password: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct AuthResponse {
    pub token: String,
    pub user: UserPublic,
}
