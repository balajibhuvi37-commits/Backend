use chrono::{DateTime, Utc};
use mongodb::bson::{oid::ObjectId, DateTime as BsonDateTime};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ContactMessageDocument {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    pub id: Option<ObjectId>,
    pub name: String,
    pub email: String,
    pub phone: Option<String>,
    pub subject: String,
    pub message: String,
    pub created_at: BsonDateTime,
}

#[derive(Debug, Deserialize)]
pub struct CreateContactRequest {
    pub name: String,
    pub email: String,
    pub phone: Option<String>,
    pub subject: String,
    pub message: String,
}

#[derive(Debug, Serialize)]
pub struct ContactMessageResponse {
    pub id: String,
    pub name: String,
    pub email: String,
    pub subject: String,
    pub created_at: String,
}

impl From<ContactMessageDocument> for ContactMessageResponse {
    fn from(doc: ContactMessageDocument) -> Self {
        let dt: DateTime<Utc> = doc.created_at.to_system_time().into();
        Self {
            id: doc.id.map(|o| o.to_hex()).unwrap_or_default(),
            name: doc.name,
            email: doc.email,
            subject: doc.subject,
            created_at: dt.to_rfc3339(),
        }
    }
}
