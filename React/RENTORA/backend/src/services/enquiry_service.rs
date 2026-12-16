use futures::TryStreamExt;
use mongodb::bson::{doc, oid::ObjectId, DateTime as BsonDateTime};

use crate::{
    database::AppState,
    errors::AppError,
    middleware::auth::AuthUser,
    models::{
        enquiry::{
            CreateEnquiryRequest, EnquiryDocument, EnquiryPropertySummary, EnquiryResponse,
            UpdateEnquiryStatusRequest,
        },
        property::PropertyDocument,
        user::UserDocument,
    },
    services::auth_service::validate_phone,
};

fn build_property_summary(prop: PropertyDocument) -> EnquiryPropertySummary {
    EnquiryPropertySummary {
        id: prop.id.map(|o| o.to_hex()).unwrap_or_default(),
        title: prop.title,
        location: prop.location,
        city: prop.city,
        rent: prop.rent,
        bhk: prop.bhk,
        image: prop.images.into_iter().next(),
    }
}

pub async fn create_enquiry(
    state: &AppState,
    user: &AuthUser,
    payload: CreateEnquiryRequest,
) -> Result<EnquiryResponse, AppError> {
    let prop_oid = ObjectId::parse_str(payload.property_id.trim())?;
    let message = payload.message.trim().to_string();
    if message.len() < 10 || message.len() > 2000 {
        return Err(AppError::Validation(vec![
            "Enquiry message must be between 10 and 2000 characters".to_string(),
        ]));
    }

    let phone = payload
        .phone
        .map(|p| p.trim().to_string())
        .filter(|p| !p.is_empty())
        .unwrap_or_else(|| user.phone.clone());

    if !validate_phone(&phone) {
        return Err(AppError::Validation(vec![
            "Please provide a valid 10-digit phone number".to_string(),
        ]));
    }

    let properties = state.db.collection::<PropertyDocument>("properties");
    let property = properties
        .find_one(doc! { "_id": prop_oid })
        .await?
        .ok_or_else(|| AppError::NotFound("Property not found".to_string()))?;

    if property.owner_id == user.id {
        return Err(AppError::BadRequest(
            "You cannot send an enquiry for your own property".to_string(),
        ));
    }

    let now = BsonDateTime::now();
    let doc_to_insert = EnquiryDocument {
        id: None,
        property_id: prop_oid,
        tenant_id: user.id,
        owner_id: property.owner_id,
        name: user.full_name.clone(),
        email: user.email.clone(),
        phone,
        message,
        move_in_date: payload
            .move_in_date
            .map(|d| d.trim().to_string())
            .filter(|d| !d.is_empty()),
        status: "pending".to_string(),
        created_at: now,
        updated_at: now,
    };

    let enquiries = state.db.collection::<EnquiryDocument>("enquiries");
    let res = enquiries.insert_one(&doc_to_insert).await?;

    let users = state.db.collection::<UserDocument>("users");
    let owner = users.find_one(doc! { "_id": property.owner_id }).await?;

    let mut saved = doc_to_insert;
    saved.id = res.inserted_id.as_object_id();

    Ok(saved.into_response(
        Some(build_property_summary(property)),
        owner.as_ref().map(|o| o.full_name.clone()),
        owner.as_ref().map(|o| o.phone.clone()),
        owner.as_ref().map(|o| o.email.clone()),
    ))
}

pub async fn get_tenant_enquiries(
    state: &AppState,
    tenant_id: ObjectId,
) -> Result<Vec<EnquiryResponse>, AppError> {
    let enquiries = state.db.collection::<EnquiryDocument>("enquiries");
    let properties = state.db.collection::<PropertyDocument>("properties");
    let users = state.db.collection::<UserDocument>("users");

    let mut cursor = enquiries
        .find(doc! { "tenant_id": tenant_id })
        .sort(doc! { "created_at": -1 })
        .await?;

    let mut list = Vec::new();
    while let Some(enq) = cursor.try_next().await? {
        let prop = properties
            .find_one(doc! { "_id": enq.property_id })
            .await?
            .map(build_property_summary);
        let owner = users.find_one(doc! { "_id": enq.owner_id }).await?;
        list.push(enq.into_response(
            prop,
            owner.as_ref().map(|o| o.full_name.clone()),
            owner.as_ref().map(|o| o.phone.clone()),
            owner.as_ref().map(|o| o.email.clone()),
        ));
    }

    Ok(list)
}

pub async fn get_owner_enquiries(
    state: &AppState,
    owner_id: ObjectId,
) -> Result<Vec<EnquiryResponse>, AppError> {
    let enquiries = state.db.collection::<EnquiryDocument>("enquiries");
    let properties = state.db.collection::<PropertyDocument>("properties");

    let mut cursor = enquiries
        .find(doc! { "owner_id": owner_id })
        .sort(doc! { "created_at": -1 })
        .await?;

    let mut list = Vec::new();
    while let Some(enq) = cursor.try_next().await? {
        let prop = properties
            .find_one(doc! { "_id": enq.property_id })
            .await?
            .map(build_property_summary);
        list.push(enq.into_response(prop, None, None, None));
    }

    Ok(list)
}

pub async fn update_enquiry_status(
    state: &AppState,
    enquiry_id: &str,
    owner_id: ObjectId,
    payload: UpdateEnquiryStatusRequest,
) -> Result<EnquiryResponse, AppError> {
    let oid = ObjectId::parse_str(enquiry_id)?;
    let status = match payload.status.trim().to_lowercase().as_str() {
        "pending" => "pending",
        "contacted" => "contacted",
        "scheduled" => "scheduled",
        "closed" => "closed",
        _ => {
            return Err(AppError::BadRequest(
                "Status must be pending, contacted, scheduled, or closed".to_string(),
            ))
        }
    };

    let enquiries = state.db.collection::<EnquiryDocument>("enquiries");
    let existing = enquiries
        .find_one(doc! { "_id": oid })
        .await?
        .ok_or_else(|| AppError::NotFound("Enquiry not found".to_string()))?;

    if existing.owner_id != owner_id {
        return Err(AppError::Forbidden(
            "You are not authorized to update this enquiry".to_string(),
        ));
    }

    enquiries
        .update_one(
            doc! { "_id": oid },
            doc! { "$set": { "status": status, "updated_at": BsonDateTime::now() } },
        )
        .await?;

    let updated = enquiries
        .find_one(doc! { "_id": oid })
        .await?
        .ok_or_else(|| AppError::NotFound("Enquiry not found".to_string()))?;

    let properties = state.db.collection::<PropertyDocument>("properties");
    let prop = properties
        .find_one(doc! { "_id": updated.property_id })
        .await?
        .map(build_property_summary);

    Ok(updated.into_response(prop, None, None, None))
}
