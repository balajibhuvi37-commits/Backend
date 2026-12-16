use chrono::{DateTime, Utc};
use mongodb::bson::{oid::ObjectId, DateTime as BsonDateTime};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EnquiryDocument {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    pub id: Option<ObjectId>,
    pub property_id: ObjectId,
    pub tenant_id: ObjectId,
    pub owner_id: ObjectId,
    pub name: String,
    pub email: String,
    pub phone: String,
    pub message: String,
    #[serde(default)]
    pub move_in_date: Option<String>,
    pub status: String,
    pub created_at: BsonDateTime,
    pub updated_at: BsonDateTime,
}

#[derive(Debug, Serialize)]
pub struct EnquiryPropertySummary {
    pub id: String,
    pub title: String,
    pub location: String,
    pub city: String,
    pub rent: i64,
    pub bhk: i32,
    pub image: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct EnquiryResponse {
    pub id: String,
    pub property_id: String,
    pub tenant_id: String,
    pub owner_id: String,
    pub name: String,
    pub email: String,
    pub phone: String,
    pub message: String,
    pub move_in_date: Option<String>,
    pub status: String,
    pub created_at: String,
    pub property: Option<EnquiryPropertySummary>,
    pub owner_name: Option<String>,
    pub owner_phone: Option<String>,
    pub owner_email: Option<String>,
}

impl EnquiryDocument {
    pub fn into_response(
        self,
        property: Option<EnquiryPropertySummary>,
        owner_name: Option<String>,
        owner_phone: Option<String>,
        owner_email: Option<String>,
    ) -> EnquiryResponse {
        let created: DateTime<Utc> = self.created_at.to_system_time().into();
        EnquiryResponse {
            id: self.id.map(|o| o.to_hex()).unwrap_or_default(),
            property_id: self.property_id.to_hex(),
            tenant_id: self.tenant_id.to_hex(),
            owner_id: self.owner_id.to_hex(),
            name: self.name,
            email: self.email,
            phone: self.phone,
            message: self.message,
            move_in_date: self.move_in_date,
            status: self.status,
            created_at: created.to_rfc3339(),
            property,
            owner_name,
            owner_phone,
            owner_email,
        }
    }
}

#[derive(Debug, Deserialize)]
pub struct CreateEnquiryRequest {
    pub property_id: String,
    pub phone: Option<String>,
    pub message: String,
    pub move_in_date: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateEnquiryStatusRequest {
    pub status: String,
}
