use std::collections::HashSet;

use futures::TryStreamExt;
use mongodb::bson::{doc, oid::ObjectId, Bson, DateTime as BsonDateTime, Document};

use crate::{
    database::AppState,
    errors::AppError,
    models::{
        enquiry::EnquiryDocument,
        favorite::FavoriteDocument,
        property::{
            CreatePropertyRequest, GeoPoint, LocationSummary, PaginatedPropertiesResponse,
            PropertyDetailResponse, PropertyDocument, PropertyQueryParams, PropertyResponse,
            UpdatePropertyRequest,
        },
        user::{OwnerContact, UserDocument},
    },
};

fn normalize_property_type(input: &str) -> Option<&'static str> {
    match input.trim().to_lowercase().as_str() {
        "apartment" | "flat" => Some("Apartment"),
        "independent house" | "house" => Some("Independent House"),
        "villa" => Some("Villa"),
        "studio" | "studio apartment" => Some("Studio"),
        "penthouse" => Some("Penthouse"),
        "duplex" => Some("Duplex"),
        "pg / co-living" | "pg" | "co-living" => Some("PG / Co-living"),
        _ => None,
    }
}

fn normalize_furnishing(input: &str) -> Option<&'static str> {
    match input.trim().to_lowercase().as_str() {
        "furnished" | "fully furnished" => Some("Furnished"),
        "semi-furnished" | "semi furnished" => Some("Semi-Furnished"),
        "unfurnished" => Some("Unfurnished"),
        _ => None,
    }
}

fn normalize_status(input: &str) -> Option<&'static str> {
    match input.trim().to_lowercase().as_str() {
        "available" => Some("available"),
        "rented" => Some("rented"),
        "paused" => Some("paused"),
        _ => None,
    }
}

fn is_valid_image_url(url: &str) -> bool {
    let trimmed = url.trim();
    trimmed.starts_with("/uploads/")
        || trimmed.starts_with("https://")
        || trimmed.starts_with("http://")
}

fn validate_coordinates(lat: f64, lng: f64) -> Result<(), String> {
    if !lat.is_finite() || !lng.is_finite() {
        return Err("Latitude and longitude must be valid numbers".to_string());
    }
    if !(-90.0..=90.0).contains(&lat) || !(-180.0..=180.0).contains(&lng) {
        return Err("Latitude must be between -90 and 90 and longitude between -180 and 180".to_string());
    }
    if lat.abs() < 0.0001 && lng.abs() < 0.0001 {
        return Err("Please select a valid location pin on the map".to_string());
    }
    Ok(())
}

async fn fetch_user_favorite_ids(
    state: &AppState,
    user_id: Option<ObjectId>,
) -> Result<HashSet<ObjectId>, AppError> {
    let mut set = HashSet::new();
    if let Some(uid) = user_id {
        let favs = state.db.collection::<FavoriteDocument>("favorites");
        let mut cursor = favs.find(doc! { "user_id": uid }).await?;
        while let Some(fav) = cursor.try_next().await? {
            set.insert(fav.property_id);
        }
    }
    Ok(set)
}

pub async fn create_property(
    state: &AppState,
    owner_id: ObjectId,
    payload: CreatePropertyRequest,
) -> Result<PropertyResponse, AppError> {
    let mut errors = Vec::new();

    let title = payload.title.trim().to_string();
    if title.len() < 5 || title.len() > 140 {
        errors.push("Title must be between 5 and 140 characters".to_string());
    }

    let description = payload.description.trim().to_string();
    if description.len() < 20 || description.len() > 4000 {
        errors.push("Description must be between 20 and 4000 characters".to_string());
    }

    if payload.rent < 1000 || payload.rent > 10_000_000 {
        errors.push("Monthly rent must be between ₹1,000 and ₹1,00,00,000".to_string());
    }

    let location = payload.location.trim().to_string();
    if location.len() < 2 {
        errors.push("Locality / area is required".to_string());
    }

    let address = payload.address.trim().to_string();
    if address.len() < 5 {
        errors.push("Full address must be at least 5 characters".to_string());
    }

    if let Err(msg) = validate_coordinates(payload.latitude, payload.longitude) {
        errors.push(msg);
    }

    if !(1..=10).contains(&payload.bhk) {
        errors.push("BHK must be between 1 and 10".to_string());
    }
    if !(1..=10).contains(&payload.bathrooms) {
        errors.push("Bathrooms must be between 1 and 10".to_string());
    }
    if !(100..=50_000).contains(&payload.area) {
        errors.push("Area must be between 100 and 50,000 sq. ft.".to_string());
    }

    let property_type = normalize_property_type(&payload.property_type)
        .unwrap_or_else(|| {
            errors.push("Invalid property type selected".to_string());
            "Apartment"
        })
        .to_string();

    let furnishing = normalize_furnishing(&payload.furnishing)
        .unwrap_or_else(|| {
            errors.push("Invalid furnishing status selected".to_string());
            "Semi-Furnished"
        })
        .to_string();

    let images: Vec<String> = payload
        .images
        .into_iter()
        .map(|u| u.trim().to_string())
        .filter(|u| is_valid_image_url(u))
        .collect();

    if images.is_empty() {
        errors.push("Please upload at least one property image".to_string());
    }

    let status = match payload.availability_status.as_deref() {
        Some(s) => normalize_status(s)
            .unwrap_or_else(|| {
                errors.push("Availability status must be available, rented, or paused".to_string());
                "available"
            })
            .to_string(),
        None => "available".to_string(),
    };

    if !errors.is_empty() {
        return Err(AppError::Validation(errors));
    }

    let city = payload
        .city
        .map(|c| c.trim().to_string())
        .filter(|c| !c.is_empty())
        .unwrap_or_else(|| "Chennai".to_string());

    let amenities: Vec<String> = payload
        .amenities
        .into_iter()
        .map(|a| a.trim().to_string())
        .filter(|a| !a.is_empty())
        .collect();

    let now = BsonDateTime::now();
    let doc_to_insert = PropertyDocument {
        id: None,
        owner_id,
        title,
        description,
        rent: payload.rent,
        deposit: payload.deposit.filter(|&d| d >= 0),
        city,
        location,
        address,
        latitude: payload.latitude,
        longitude: payload.longitude,
        geo: GeoPoint::from_lat_lng(payload.latitude, payload.longitude),
        bhk: payload.bhk,
        bathrooms: payload.bathrooms,
        area: payload.area,
        property_type,
        furnishing,
        amenities,
        images,
        availability_status: status,
        featured: false,
        created_at: now,
        updated_at: now,
    };

    let properties = state.db.collection::<PropertyDocument>("properties");
    let res = properties.insert_one(&doc_to_insert).await?;
    let inserted_id = res
        .inserted_id
        .as_object_id()
        .ok_or_else(|| AppError::Internal("Failed to get inserted property ID".to_string()))?;

    let mut saved = doc_to_insert;
    saved.id = Some(inserted_id);
    Ok(saved.into_response(None, Some(false)))
}

pub async fn list_or_search_properties(
    state: &AppState,
    params: PropertyQueryParams,
    current_user_id: Option<ObjectId>,
) -> Result<PaginatedPropertiesResponse, AppError> {
    let mut filter = Document::new();

    // Default to available properties unless owner_id or explicit availability_status is provided
    if let Some(ref status) = params.availability_status {
        let trimmed = status.trim();
        if !trimmed.is_empty() && trimmed.to_lowercase() != "all" {
            if let Some(norm) = normalize_status(trimmed) {
                filter.insert("availability_status", norm);
            }
        }
    } else if params.owner_id.is_none() {
        filter.insert("availability_status", "available");
    }

    if let Some(ref owner_id_str) = params.owner_id {
        let oid = ObjectId::parse_str(owner_id_str.trim())?;
        filter.insert("owner_id", oid);
    }

    if let Some(featured) = params.featured {
        filter.insert("featured", featured);
    }

    if let Some(ref city) = params.city {
        let trimmed = city.trim();
        if !trimmed.is_empty() && trimmed.to_lowercase() != "all" {
            let escaped = regex::escape(trimmed);
            filter.insert(
                "city",
                doc! { "$regex": format!("^{}$", escaped), "$options": "i" },
            );
        }
    }

    if let Some(ref location) = params.location {
        let trimmed = location.trim();
        if !trimmed.is_empty() {
            let escaped = regex::escape(trimmed);
            filter.insert(
                "$or",
                vec![
                    doc! { "location": { "$regex": &escaped, "$options": "i" } },
                    doc! { "address": { "$regex": &escaped, "$options": "i" } },
                ],
            );
        }
    }

    if let Some(ref q) = params.q {
        let trimmed = q.trim();
        if !trimmed.is_empty() {
            let escaped = regex::escape(trimmed);
            let q_or = vec![
                doc! { "title": { "$regex": &escaped, "$options": "i" } },
                doc! { "location": { "$regex": &escaped, "$options": "i" } },
                doc! { "address": { "$regex": &escaped, "$options": "i" } },
                doc! { "description": { "$regex": &escaped, "$options": "i" } },
                doc! { "city": { "$regex": &escaped, "$options": "i" } },
            ];
            if filter.contains_key("$or") {
                filter.insert("$and", vec![doc! { "$or": q_or }]);
            } else {
                filter.insert("$or", q_or);
            }
        }
    }

    if params.min_rent.is_some() || params.max_rent.is_some() {
        let mut rent_doc = Document::new();
        if let Some(min) = params.min_rent {
            rent_doc.insert("$gte", min);
        }
        if let Some(max) = params.max_rent {
            rent_doc.insert("$lte", max);
        }
        filter.insert("rent", rent_doc);
    }

    if let Some(bhk) = params.bhk {
        if bhk >= 4 {
            filter.insert("bhk", doc! { "$gte": 4 });
        } else if bhk > 0 {
            filter.insert("bhk", bhk);
        }
    }

    if let Some(ref ptype) = params.property_type {
        let trimmed = ptype.trim();
        if !trimmed.is_empty() && trimmed.to_lowercase() != "all" {
            if let Some(norm) = normalize_property_type(trimmed) {
                filter.insert("property_type", norm);
            } else {
                filter.insert(
                    "property_type",
                    doc! { "$regex": regex::escape(trimmed), "$options": "i" },
                );
            }
        }
    }

    if let Some(ref furn) = params.furnishing {
        let trimmed = furn.trim();
        if !trimmed.is_empty() && trimmed.to_lowercase() != "all" {
            if let Some(norm) = normalize_furnishing(trimmed) {
                filter.insert("furnishing", norm);
            }
        }
    }

    if let Some(ref amenities_csv) = params.amenities {
        let list: Vec<Bson> = amenities_csv
            .split(',')
            .map(|s| s.trim())
            .filter(|s| !s.is_empty())
            .map(|s| Bson::String(s.to_string()))
            .collect();
        if !list.is_empty() {
            filter.insert("amenities", doc! { "$all": list });
        }
    }

    if let (Some(lat), Some(lng)) = (params.lat, params.lng) {
        let radius_km = params.radius_km.unwrap_or(5.0).clamp(0.5, 50.0);
        let radius_radians = radius_km / 6378.1;
        filter.insert(
            "geo",
            doc! {
                "$geoWithin": {
                    "$centerSphere": [[lng, lat], radius_radians]
                }
            },
        );
    }

    let sort_doc = match params.sort.as_deref() {
        Some("price_asc") => doc! { "rent": 1, "created_at": -1 },
        Some("price_desc") => doc! { "rent": -1, "created_at": -1 },
        _ => doc! { "created_at": -1 },
    };

    let page = params.page.unwrap_or(1).max(1);
    let limit = params.limit.unwrap_or(24).clamp(1, 100);
    let skip = (page - 1) * limit;

    let properties = state.db.collection::<PropertyDocument>("properties");
    let total = properties.count_documents(filter.clone()).await?;
    let total_pages = if total == 0 {
        1
    } else {
        total.div_ceil(limit)
    };

    let mut cursor = properties
        .find(filter)
        .sort(sort_doc)
        .skip(skip)
        .limit(limit as i64)
        .await?;

    let fav_ids = fetch_user_favorite_ids(state, current_user_id).await?;
    let mut items = Vec::new();
    while let Some(doc_item) = cursor.try_next().await? {
        let is_fav = doc_item
            .id
            .map(|id| fav_ids.contains(&id))
            .unwrap_or(false);
        items.push(doc_item.into_response(None, Some(is_fav)));
    }

    Ok(PaginatedPropertiesResponse {
        items,
        total,
        page,
        limit,
        total_pages,
    })
}

pub async fn get_property_detail(
    state: &AppState,
    property_id: &str,
    current_user_id: Option<ObjectId>,
) -> Result<PropertyDetailResponse, AppError> {
    let oid = ObjectId::parse_str(property_id)?;
    let properties = state.db.collection::<PropertyDocument>("properties");
    let prop = properties
        .find_one(doc! { "_id": oid })
        .await?
        .ok_or_else(|| AppError::NotFound("Property not found".to_string()))?;

    let users = state.db.collection::<UserDocument>("users");
    let owner_contact = users
        .find_one(doc! { "_id": prop.owner_id })
        .await?
        .map(|u| OwnerContact {
            id: u.id.map(|o| o.to_hex()).unwrap_or_default(),
            full_name: u.full_name,
            email: u.email,
            phone: u.phone,
        });

    let fav_ids = fetch_user_favorite_ids(state, current_user_id).await?;
    let is_fav = fav_ids.contains(&oid);

    // Fetch similar properties in same city/location or matching BHK, excluding self
    let similar_filter = doc! {
        "_id": { "$ne": oid },
        "availability_status": "available",
        "city": &prop.city,
        "$or": [
            { "location": { "$regex": regex::escape(&prop.location), "$options": "i" } },
            { "bhk": prop.bhk }
        ]
    };

    let mut cursor = properties
        .find(similar_filter)
        .sort(doc! { "created_at": -1 })
        .limit(4)
        .await?;

    let mut similar_properties = Vec::new();
    while let Some(sim) = cursor.try_next().await? {
        let sim_fav = sim.id.map(|id| fav_ids.contains(&id)).unwrap_or(false);
        similar_properties.push(sim.into_response(None, Some(sim_fav)));
    }

    Ok(PropertyDetailResponse {
        property: prop.into_response(owner_contact, Some(is_fav)),
        similar_properties,
    })
}

pub async fn update_property(
    state: &AppState,
    property_id: &str,
    owner_id: ObjectId,
    payload: UpdatePropertyRequest,
) -> Result<PropertyResponse, AppError> {
    let oid = ObjectId::parse_str(property_id)?;
    let properties = state.db.collection::<PropertyDocument>("properties");
    let existing = properties
        .find_one(doc! { "_id": oid })
        .await?
        .ok_or_else(|| AppError::NotFound("Property not found".to_string()))?;

    if existing.owner_id != owner_id {
        return Err(AppError::Forbidden(
            "You are not authorized to edit this property".to_string(),
        ));
    }

    let mut errors = Vec::new();
    let mut set_doc = doc! { "updated_at": BsonDateTime::now() };

    if let Some(title) = payload.title {
        let t = title.trim().to_string();
        if t.len() < 5 || t.len() > 140 {
            errors.push("Title must be between 5 and 140 characters".to_string());
        } else {
            set_doc.insert("title", t);
        }
    }

    if let Some(desc) = payload.description {
        let d = desc.trim().to_string();
        if d.len() < 20 || d.len() > 4000 {
            errors.push("Description must be between 20 and 4000 characters".to_string());
        } else {
            set_doc.insert("description", d);
        }
    }

    if let Some(rent) = payload.rent {
        if rent < 1000 || rent > 10_000_000 {
            errors.push("Monthly rent must be between ₹1,000 and ₹1,00,00,000".to_string());
        } else {
            set_doc.insert("rent", rent);
        }
    }

    if let Some(deposit) = payload.deposit {
        if deposit >= 0 {
            set_doc.insert("deposit", deposit);
        }
    }

    if let Some(city) = payload.city {
        let c = city.trim().to_string();
        if !c.is_empty() {
            set_doc.insert("city", c);
        }
    }

    if let Some(loc) = payload.location {
        let l = loc.trim().to_string();
        if l.len() < 2 {
            errors.push("Location is required".to_string());
        } else {
            set_doc.insert("location", l);
        }
    }

    if let Some(addr) = payload.address {
        let a = addr.trim().to_string();
        if a.len() < 5 {
            errors.push("Full address must be at least 5 characters".to_string());
        } else {
            set_doc.insert("address", a);
        }
    }

    let new_lat = payload.latitude.unwrap_or(existing.latitude);
    let new_lng = payload.longitude.unwrap_or(existing.longitude);
    if payload.latitude.is_some() || payload.longitude.is_some() {
        if let Err(msg) = validate_coordinates(new_lat, new_lng) {
            errors.push(msg);
        } else {
            set_doc.insert("latitude", new_lat);
            set_doc.insert("longitude", new_lng);
            set_doc.insert(
                "geo",
                doc! { "type": "Point", "coordinates": [new_lng, new_lat] },
            );
        }
    }

    if let Some(bhk) = payload.bhk {
        if !(1..=10).contains(&bhk) {
            errors.push("BHK must be between 1 and 10".to_string());
        } else {
            set_doc.insert("bhk", bhk);
        }
    }

    if let Some(bathrooms) = payload.bathrooms {
        if !(1..=10).contains(&bathrooms) {
            errors.push("Bathrooms must be between 1 and 10".to_string());
        } else {
            set_doc.insert("bathrooms", bathrooms);
        }
    }

    if let Some(area) = payload.area {
        if !(100..=50_000).contains(&area) {
            errors.push("Area must be between 100 and 50,000 sq. ft.".to_string());
        } else {
            set_doc.insert("area", area);
        }
    }

    if let Some(ptype) = payload.property_type {
        if let Some(norm) = normalize_property_type(&ptype) {
            set_doc.insert("property_type", norm);
        } else {
            errors.push("Invalid property type".to_string());
        }
    }

    if let Some(furn) = payload.furnishing {
        if let Some(norm) = normalize_furnishing(&furn) {
            set_doc.insert("furnishing", norm);
        } else {
            errors.push("Invalid furnishing status".to_string());
        }
    }

    if let Some(amenities) = payload.amenities {
        let cleaned: Vec<String> = amenities
            .into_iter()
            .map(|a| a.trim().to_string())
            .filter(|a| !a.is_empty())
            .collect();
        set_doc.insert("amenities", cleaned);
    }

    if let Some(images) = payload.images {
        let cleaned: Vec<String> = images
            .into_iter()
            .map(|u| u.trim().to_string())
            .filter(|u| is_valid_image_url(u))
            .collect();
        if cleaned.is_empty() {
            errors.push("Property must have at least one valid image".to_string());
        } else {
            set_doc.insert("images", cleaned);
        }
    }

    if let Some(status) = payload.availability_status {
        if let Some(norm) = normalize_status(&status) {
            set_doc.insert("availability_status", norm);
        } else {
            errors.push("Status must be available, rented, or paused".to_string());
        }
    }

    if !errors.is_empty() {
        return Err(AppError::Validation(errors));
    }

    properties
        .update_one(doc! { "_id": oid }, doc! { "$set": set_doc })
        .await?;

    let updated = properties
        .find_one(doc! { "_id": oid })
        .await?
        .ok_or_else(|| AppError::NotFound("Property not found".to_string()))?;

    Ok(updated.into_response(None, None))
}

pub async fn delete_property(
    state: &AppState,
    property_id: &str,
    owner_id: ObjectId,
) -> Result<(), AppError> {
    let oid = ObjectId::parse_str(property_id)?;
    let properties = state.db.collection::<PropertyDocument>("properties");
    let existing = properties
        .find_one(doc! { "_id": oid })
        .await?
        .ok_or_else(|| AppError::NotFound("Property not found".to_string()))?;

    if existing.owner_id != owner_id {
        return Err(AppError::Forbidden(
            "You are not authorized to delete this property".to_string(),
        ));
    }

    properties.delete_one(doc! { "_id": oid }).await?;

    // Clean up associated favorites and enquiries
    let favorites = state.db.collection::<FavoriteDocument>("favorites");
    favorites.delete_many(doc! { "property_id": oid }).await?;

    let enquiries = state.db.collection::<EnquiryDocument>("enquiries");
    enquiries.delete_many(doc! { "property_id": oid }).await?;

    Ok(())
}

pub async fn get_popular_locations(state: &AppState) -> Result<Vec<LocationSummary>, AppError> {
    let properties = state.db.collection::<PropertyDocument>("properties");
    let pipeline = vec![
        doc! { "$match": { "availability_status": "available" } },
        doc! {
            "$group": {
                "_id": { "location": "$location", "city": "$city" },
                "count": { "$sum": 1 },
                "avg_rent": { "$avg": "$rent" }
            }
        },
        doc! { "$sort": { "count": -1 } },
        doc! { "$limit": 12 },
    ];

    let mut cursor = properties.aggregate(pipeline).await?;
    let mut results = Vec::new();
    while let Some(doc_row) = cursor.try_next().await? {
        if let Ok(id_doc) = doc_row.get_document("_id") {
            let location = id_doc.get_str("location").unwrap_or_default().to_string();
            let city = id_doc.get_str("city").unwrap_or("Chennai").to_string();
            let count = doc_row.get_i32("count").map(|c| c as i64).or_else(|_| doc_row.get_i64("count")).unwrap_or(0);
            let avg_rent = doc_row.get_f64("avg_rent").map(|v| v.round() as i64).unwrap_or(0);
            if !location.is_empty() {
                results.push(LocationSummary {
                    location,
                    city,
                    count,
                    avg_rent,
                });
            }
        }
    }

    Ok(results)
}

#[cfg(test)]
mod tests {
    use super::{
        is_valid_image_url, normalize_furnishing, normalize_property_type, normalize_status,
        validate_coordinates,
    };

    #[test]
    fn test_property_normalizers() {
        assert_eq!(normalize_property_type("flat"), Some("Apartment"));
        assert_eq!(normalize_property_type("Villa"), Some("Villa"));
        assert_eq!(normalize_property_type("unknown"), None);

        assert_eq!(normalize_furnishing("semi furnished"), Some("Semi-Furnished"));
        assert_eq!(normalize_furnishing("Fully Furnished"), Some("Furnished"));

        assert_eq!(normalize_status("AVAILABLE"), Some("available"));
        assert_eq!(normalize_status("invalid"), None);
    }

    #[test]
    fn test_coordinate_and_image_validation() {
        assert!(validate_coordinates(13.0827, 80.2707).is_ok());
        assert!(validate_coordinates(0.0, 0.0).is_err());
        assert!(validate_coordinates(95.0, 80.27).is_err());

        assert!(is_valid_image_url("/uploads/abc.jpg"));
        assert!(is_valid_image_url("https://example.com/home.webp"));
        assert!(!is_valid_image_url("data:image/png;base64,AAA"));
    }
}
