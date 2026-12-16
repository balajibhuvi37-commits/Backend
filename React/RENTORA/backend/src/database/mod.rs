use std::sync::Arc;

use mongodb::{
    bson::doc,
    options::{ClientOptions, IndexOptions},
    Client, Database, IndexModel,
};

use crate::config::AppConfig;
use crate::models::{
    contact::ContactMessageDocument, enquiry::EnquiryDocument, favorite::FavoriteDocument,
    property::PropertyDocument, user::UserDocument,
};

#[derive(Clone)]
pub struct AppState {
    pub db: Database,
    pub config: Arc<AppConfig>,
}

pub async fn connect_database(config: &AppConfig) -> Result<Database, mongodb::error::Error> {
    let mut client_options = ClientOptions::parse(&config.mongodb_uri).await?;
    client_options.app_name = Some("RENTORA".to_string());

    let client = Client::with_options(client_options)?;
    let db = client.database(&config.mongodb_db_name);

    // Verify database connectivity immediately at startup
    db.run_command(doc! { "ping": 1 }).await?;
    tracing::info!(
        "Connected to MongoDB database '{}'",
        config.mongodb_db_name
    );

    ensure_indexes(&db).await?;

    Ok(db)
}

pub async fn ensure_indexes(db: &Database) -> Result<(), mongodb::error::Error> {
    // 1. Users collection: unique email index
    let users = db.collection::<UserDocument>("users");
    users
        .create_index(
            IndexModel::builder()
                .keys(doc! { "email": 1 })
                .options(IndexOptions::builder().unique(true).build())
                .build(),
        )
        .await?;

    // 2. Properties collection: search, filter, sort, owner, text, and 2dsphere geospatial indexes
    let properties = db.collection::<PropertyDocument>("properties");
    let property_indexes = vec![
        IndexModel::builder()
            .keys(doc! { "city": 1, "location": 1, "availability_status": 1 })
            .build(),
        IndexModel::builder().keys(doc! { "rent": 1 }).build(),
        IndexModel::builder().keys(doc! { "bhk": 1 }).build(),
        IndexModel::builder().keys(doc! { "property_type": 1 }).build(),
        IndexModel::builder().keys(doc! { "furnishing": 1 }).build(),
        IndexModel::builder().keys(doc! { "owner_id": 1 }).build(),
        IndexModel::builder().keys(doc! { "created_at": -1 }).build(),
        IndexModel::builder().keys(doc! { "geo": "2dsphere" }).build(),
        IndexModel::builder()
            .keys(doc! {
                "title": "text",
                "description": "text",
                "location": "text",
                "address": "text",
                "city": "text"
            })
            .build(),
    ];
    properties.create_indexes(property_indexes).await?;

    // 3. Favorites collection: unique (user_id, property_id)
    let favorites = db.collection::<FavoriteDocument>("favorites");
    favorites
        .create_index(
            IndexModel::builder()
                .keys(doc! { "user_id": 1, "property_id": 1 })
                .options(IndexOptions::builder().unique(true).build())
                .build(),
        )
        .await?;

    // 4. Enquiries collection: tenant_id, owner_id, property_id, created_at
    let enquiries = db.collection::<EnquiryDocument>("enquiries");
    enquiries
        .create_indexes(vec![
            IndexModel::builder()
                .keys(doc! { "tenant_id": 1, "created_at": -1 })
                .build(),
            IndexModel::builder()
                .keys(doc! { "owner_id": 1, "created_at": -1 })
                .build(),
            IndexModel::builder()
                .keys(doc! { "property_id": 1 })
                .build(),
        ])
        .await?;

    // 5. Contact messages collection
    let contacts = db.collection::<ContactMessageDocument>("contact_messages");
    contacts
        .create_index(IndexModel::builder().keys(doc! { "created_at": -1 }).build())
        .await?;

    tracing::info!("MongoDB indexes verified/created successfully");
    Ok(())
}
