use std::path::Path;

use axum::extract::Multipart;
use tokio::fs;
use uuid::Uuid;

use crate::{database::AppState, errors::AppError};

const MAX_FILES_PER_REQUEST: usize = 10;

fn detect_image_extension(bytes: &[u8]) -> Option<&'static str> {
    if bytes.len() >= 3 && bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF {
        return Some("jpg");
    }
    if bytes.len() >= 8
        && bytes[0] == 0x89
        && bytes[1] == 0x50
        && bytes[2] == 0x4E
        && bytes[3] == 0x47
        && bytes[4] == 0x0D
        && bytes[5] == 0x0A
        && bytes[6] == 0x1A
        && bytes[7] == 0x0A
    {
        return Some("png");
    }
    if bytes.len() >= 12 && &bytes[0..4] == b"RIFF" && &bytes[8..12] == b"WEBP" {
        return Some("webp");
    }
    None
}

pub async fn upload_property_images(
    state: &AppState,
    mut multipart: Multipart,
) -> Result<Vec<String>, AppError> {
    let upload_dir = Path::new(&state.config.upload_dir);
    fs::create_dir_all(upload_dir)
        .await
        .map_err(|e| AppError::Internal(format!("Failed to initialize upload directory: {}", e)))?;

    let mut urls = Vec::new();
    let max_bytes = state.config.max_upload_size_bytes;

    while let Some(field) = multipart
        .next_field()
        .await
        .map_err(|e| AppError::BadRequest(format!("Invalid multipart payload: {}", e)))?
    {
        if urls.len() >= MAX_FILES_PER_REQUEST {
            return Err(AppError::BadRequest(format!(
                "You can upload at most {} images at a time",
                MAX_FILES_PER_REQUEST
            )));
        }

        let content_type = field
            .content_type()
            .map(|m| m.to_string())
            .unwrap_or_default();

        if !content_type.is_empty()
            && !matches!(
                content_type.as_str(),
                "image/jpeg" | "image/jpg" | "image/png" | "image/webp"
            )
        {
            return Err(AppError::BadRequest(
                "Only JPEG, PNG, and WebP images are supported".to_string(),
            ));
        }

        let data = field
            .bytes()
            .await
            .map_err(|e| AppError::BadRequest(format!("Failed to read uploaded file: {}", e)))?;

        if data.is_empty() {
            continue;
        }

        if data.len() > max_bytes {
            let max_mb = max_bytes / (1024 * 1024);
            return Err(AppError::PayloadTooLarge(format!(
                "Each image must be smaller than {} MB",
                max_mb
            )));
        }

        let ext = detect_image_extension(&data).ok_or_else(|| {
            AppError::BadRequest(
                "Uploaded file is not a valid JPEG, PNG, or WebP image".to_string(),
            )
        })?;

        let filename = format!("{}.{}", Uuid::new_v4(), ext);
        let dest = upload_dir.join(&filename);
        fs::write(&dest, &data)
            .await
            .map_err(|e| AppError::Internal(format!("Failed to save uploaded image: {}", e)))?;

        urls.push(format!("/uploads/{}", filename));
    }

    if urls.is_empty() {
        return Err(AppError::BadRequest(
            "Please select at least one valid image to upload".to_string(),
        ));
    }

    Ok(urls)
}

#[cfg(test)]
mod tests {
    use super::detect_image_extension;

    #[test]
    fn test_detect_image_magic_bytes() {
        assert_eq!(detect_image_extension(&[0xFF, 0xD8, 0xFF, 0xE0]), Some("jpg"));
        assert_eq!(
            detect_image_extension(&[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
            Some("png")
        );
        assert_eq!(
            detect_image_extension(b"RIFF\x00\x00\x00\x00WEBP"),
            Some("webp")
        );
        assert_eq!(detect_image_extension(b"not-an-image"), None);
    }
}
