use argon2::{
    password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};
use rand_core::OsRng;
use chrono::{Duration, Utc};
use jsonwebtoken::{decode, encode, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};

use crate::errors::AppError;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Claims {
    pub sub: String,
    pub email: String,
    pub role: String,
    pub iat: usize,
    pub exp: usize,
}

pub fn hash_password(password: &str) -> Result<String, AppError> {
    let salt = SaltString::generate(&mut OsRng);
    let argon2 = Argon2::default();
    argon2
        .hash_password(password.as_bytes(), &salt)
        .map(|hash| hash.to_string())
        .map_err(|e| AppError::Internal(format!("Password hashing failed: {}", e)))
}

pub fn verify_password(password: &str, password_hash: &str) -> Result<bool, AppError> {
    let parsed_hash = PasswordHash::new(password_hash)
        .map_err(|e| AppError::Internal(format!("Invalid stored password hash: {}", e)))?;
    Ok(Argon2::default()
        .verify_password(password.as_bytes(), &parsed_hash)
        .is_ok())
}

pub fn create_jwt(
    user_id: &str,
    email: &str,
    role: &str,
    secret: &str,
    expires_in_hours: i64,
) -> Result<String, AppError> {
    let now = Utc::now();
    let exp = (now + Duration::hours(expires_in_hours)).timestamp() as usize;
    let iat = now.timestamp() as usize;

    let claims = Claims {
        sub: user_id.to_string(),
        email: email.to_string(),
        role: role.to_string(),
        iat,
        exp,
    };

    encode(
        &Header::default(),
        &claims,
        &EncodingKey::from_secret(secret.as_bytes()),
    )
    .map_err(|e| AppError::Internal(format!("Failed to issue authentication token: {}", e)))
}

pub fn verify_jwt(token: &str, secret: &str) -> Result<Claims, AppError> {
    let validation = Validation::default();
    decode::<Claims>(
        token,
        &DecodingKey::from_secret(secret.as_bytes()),
        &validation,
    )
    .map(|data| data.claims)
    .map_err(|_| AppError::Unauthorized("Invalid or expired authentication token".to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_argon2_hash_and_verify() {
        let password = "RentoraStrongPassword!2026";
        let hashed = hash_password(password).expect("hashing should succeed");
        assert_ne!(hashed, password);
        assert!(hashed.starts_with("$argon2"));
        assert!(verify_password(password, &hashed).expect("verify should succeed"));
        assert!(!verify_password("WrongPassword123", &hashed).expect("verify should succeed"));
    }

    #[test]
    fn test_jwt_create_and_verify() {
        let secret = "super_secret_test_key_at_least_32_chars";
        let token = create_jwt("65f000000000000000000001", "user@rentora.in", "owner", secret, 24)
            .expect("jwt creation should succeed");
        let claims = verify_jwt(&token, secret).expect("jwt verification should succeed");
        assert_eq!(claims.sub, "65f000000000000000000001");
        assert_eq!(claims.email, "user@rentora.in");
        assert_eq!(claims.role, "owner");

        assert!(verify_jwt(&token, "wrong_secret_key_for_testing_12345").is_err());
    }
}
