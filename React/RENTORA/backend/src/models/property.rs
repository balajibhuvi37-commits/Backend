use chrono::{DateTime, Utc};
use mongodb::bson::{oid::ObjectId, DateTime as BsonDateTime};
use serde::{Deserialize, Serialize};

use crate::models::user::OwnerContact;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GeoPoint {
    #[serde(rename = "type")]
    pub geo_type: String,
    /// GeoJSON format: [longitude, latitude]
    pub coordinates: [f64; 2],
}

impl GeoPoint {
    pub fn from_lat_lng(latitude: f64, longitude: f64) -> Self {
        Self {
            geo_type: "Point".to_string(),
            coordinates: [longitude, latitude],
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PropertyDocument {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    pub id: Option<ObjectId>,
    pub owner_id: ObjectId,
    pub title: String,
    pub description: String,
    pub rent: i64,
    #[serde(default)]
    pub deposit: Option<i64>,
    pub city: String,
    pub location: String,
    pub address: String,
    pub latitude: f64,
    pub longitude: f64,
    pub geo: GeoPoint,
    pub bhk: i32,
    pub bathrooms: i32,
    pub area: i32,
    pub property_type: String,
    pub furnishing: String,
    #[serde(default)]
    pub amenities: Vec<String>,
    #[serde(default)]
    pub images: Vec<String>,
    pub availability_status: String,
    #[serde(default)]
    pub featured: bool,
    pub created_at: BsonDateTime,
    pub updated_at: BsonDateTime,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PropertyResponse {
    pub id: String,
    pub owner_id: String,
    pub title: String,
    pub description: String,
    pub rent: i64,
    pub deposit: Option<i64>,
    pub city: String,
    pub location: String,
    pub address: String,
    pub latitude: f64,
    pub longitude: f64,
    pub bhk: i32,
    pub bathrooms: i32,
    pub area: i32,
    pub property_type: String,
    pub furnishing: String,
    pub amenities: Vec<String>,
    pub images: Vec<String>,
    pub availability_status: String,
    pub featured: bool,
    pub created_at: String,
    pub updated_at: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub owner: Option<OwnerContact>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub is_favorited: Option<bool>,
}

impl PropertyDocument {
    pub fn into_response(
        self,
        owner: Option<OwnerContact>,
        is_favorited: Option<bool>,
    ) -> PropertyResponse {
        let created: DateTime<Utc> = self.created_at.to_system_time().into();
        let updated: DateTime<Utc> = self.updated_at.to_system_time().into();
        PropertyResponse {
            id: self.id.map(|oid| oid.to_hex()).unwrap_or_default(),
            owner_id: self.owner_id.to_hex(),
            title: self.title,
            description: self.description,
            rent: self.rent,
            deposit: self.deposit,
            city: self.city,
            location: self.location,
            address: self.address,
            latitude: self.latitude,
            longitude: self.longitude,
            bhk: self.bhk,
            bathrooms: self.bathrooms,
            area: self.area,
            property_type: self.property_type,
            furnishing: self.furnishing,
            amenities: self.amenities,
            images: self.images,
            availability_status: self.availability_status,
            featured: self.featured,
            created_at: created.to_rfc3339(),
            updated_at: updated.to_rfc3339(),
            owner,
            is_favorited,
        }
    }
}

#[derive(Debug, Serialize)]
pub struct PropertyDetailResponse {
    pub property: PropertyResponse,
    pub similar_properties: Vec<PropertyResponse>,
}

#[derive(Debug, Serialize)]
pub struct PaginatedPropertiesResponse {
    pub items: Vec<PropertyResponse>,
    pub total: u64,
    pub page: u64,
    pub limit: u64,
    pub total_pages: u64,
}

#[derive(Debug, Serialize)]
pub struct LocationSummary {
    pub location: String,
    pub city: String,
    pub count: i64,
    pub avg_rent: i64,
}

#[derive(Debug, Deserialize)]
pub struct CreatePropertyRequest {
    pub title: String,
    pub description: String,
    pub rent: i64,
    pub deposit: Option<i64>,
    pub city: Option<String>,
    pub location: String,
    pub address: String,
    pub latitude: f64,
    pub longitude: f64,
    pub bhk: i32,
    pub bathrooms: i32,
    pub area: i32,
    pub property_type: String,
    pub furnishing: String,
    pub amenities: Vec<String>,
    pub images: Vec<String>,
    pub availability_status: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct UpdatePropertyRequest {
    pub title: Option<String>,
    pub description: Option<String>,
    pub rent: Option<i64>,
    pub deposit: Option<i64>,
    pub city: Option<String>,
    pub location: Option<String>,
    pub address: Option<String>,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub bhk: Option<i32>,
    pub bathrooms: Option<i32>,
    pub area: Option<i32>,
    pub property_type: Option<String>,
    pub furnishing: Option<String>,
    pub amenities: Option<Vec<String>>,
    pub images: Option<Vec<String>>,
    pub availability_status: Option<String>,
}

#[derive(Debug, Deserialize, Default)]
pub struct PropertyQueryParams {
    pub q: Option<String>,
    pub city: Option<String>,
    pub location: Option<String>,
    pub min_rent: Option<i64>,
    pub max_rent: Option<i64>,
    pub bhk: Option<i32>,
    pub property_type: Option<String>,
    pub furnishing: Option<String>,
    pub amenities: Option<String>,
    pub availability_status: Option<String>,
    pub owner_id: Option<String>,
    pub featured: Option<bool>,
    pub sort: Option<String>,
    pub lat: Option<f64>,
    pub lng: Option<f64>,
    pub radius_km: Option<f64>,
    pub page: Option<u64>,
    pub limit: Option<u64>,
}
