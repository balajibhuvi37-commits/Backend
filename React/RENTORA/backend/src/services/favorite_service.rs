use futures::TryStreamExt;
use mongodb::bson::{doc, oid::ObjectId, DateTime as BsonDateTime};

use crate::{
    database::AppState,
    errors::AppError,
    models::{
        favorite::{FavoriteDocument, FavoriteItemResponse},
        property::PropertyDocument,
    },
};

pub async fn add_favorite(
    state: &AppState,
    user_id: ObjectId,
    property_id: &str,
) -> Result<String, AppError> {
    let prop_oid = ObjectId::parse_str(property_id)?;
    let properties = state.db.collection::<PropertyDocument>("properties");
    if properties
        .find_one(doc! { "_id": prop_oid })
        .await?
        .is_none()
    {
        return Err(AppError::NotFound("Property not found".to_string()));
    }

    let favorites = state.db.collection::<FavoriteDocument>("favorites");
    if let Some(existing) = favorites
        .find_one(doc! { "user_id": user_id, "property_id": prop_oid })
        .await?
    {
        return Ok(existing.id.map(|o| o.to_hex()).unwrap_or_default());
    }

    let fav = FavoriteDocument {
        id: None,
        user_id,
        property_id: prop_oid,
        created_at: BsonDateTime::now(),
    };
    let res = favorites.insert_one(fav).await?;
    Ok(res
        .inserted_id
        .as_object_id()
        .map(|o| o.to_hex())
        .unwrap_or_default())
}

pub async fn remove_favorite(
    state: &AppState,
    user_id: ObjectId,
    property_id: &str,
) -> Result<(), AppError> {
    let prop_oid = ObjectId::parse_str(property_id)?;
    let favorites = state.db.collection::<FavoriteDocument>("favorites");
    favorites
        .delete_one(doc! { "user_id": user_id, "property_id": prop_oid })
        .await?;
    Ok(())
}

pub async fn list_favorites(
    state: &AppState,
    user_id: ObjectId,
) -> Result<Vec<FavoriteItemResponse>, AppError> {
    let favorites = state.db.collection::<FavoriteDocument>("favorites");
    let properties = state.db.collection::<PropertyDocument>("properties");

    let mut cursor = favorites
        .find(doc! { "user_id": user_id })
        .sort(doc! { "created_at": -1 })
        .await?;

    let mut items = Vec::new();
    while let Some(fav) = cursor.try_next().await? {
        if let Some(prop) = properties.find_one(doc! { "_id": fav.property_id }).await? {
            if let Some(fav_id) = fav.id {
                items.push(FavoriteItemResponse::new(
                    fav_id,
                    fav.created_at,
                    prop.into_response(None, Some(true)),
                ));
            }
        }
    }

    Ok(items)
}
