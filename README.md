# SA to SA Auth Service

This service provides a way to authenticate between two service accounts in Google Cloud Platform. It uses the `google-auth-library` to create OIDC tokens and identity tokens with impersonation.

## Endpoints

### `GET /get-id-token`

This endpoint returns an OIDC token that can be used to authenticate with other Google Cloud services.

**Example:**

```bash
curl http://localhost:3000/get-id-token
```

### `GET /get-id-token-with-imp`

This endpoint returns an ID token with impersonation. This is useful when you want to a service account to act as another service account.

**Example:**

```bash
curl http://localhost:3000/get-id-token-with-imp
```

### `GET /get-action-link`

This is a guarded endpoint that requires a valid GCP token in the `Authorization` header. It returns an action link.

**Example:**

```bash
curl http://localhost:3000/get-action-link -H "Authorization: Bearer <your-gcp-token>"
```

## Environment Variables

The following environment variables need to be set for the service to work correctly:

- `SERVICE_URL`: The URL of the service that you want to authenticate with.
- `OMS_SERVICE_URL`: The URL of the service that you want to impersonate.

## Running the service

1. Install the dependencies:

```bash
yarn install
```

2. Start the service:

```bash
yarn start
```
