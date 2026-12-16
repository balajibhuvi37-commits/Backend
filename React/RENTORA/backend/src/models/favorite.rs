use chrono::{DateTime, Utc};
use mongodb::bson::{oid::ObjectId, DateTime as BsonDateTime};
use serde::{Deserialize, Serialize};

use crate::models::property::PropertyResponse;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FavoriteDocument {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    pub id: Option<ObjectId>,
    pub user_id: ObjectId,
    pub property_id: ObjectId,
    pub created_at: BsonDateTime,
}

#[derive(Debug, Serialize)]
pub struct FavoriteItemResponse {
    pub id: String,
    pub property_id: String,
    pub saved_at: String,
    pub property: PropertyResponse,
}

impl FavoriteItemResponse {
    pub fn new(fav_id: ObjectId, saved_at: BsonDateTime, property: PropertyResponse) -> Self {
        let dt: DateTime<Utc> = saved_at.to_system_time().into();
        Self {
            id: fav_id.to_hex(),
            property_id: property.id.clone(),
            saved_at: dt.to_rfc3339(),
            property,
        }
    }
}
