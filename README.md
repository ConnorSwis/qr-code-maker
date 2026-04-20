# QR Code Maker

A production-ready static web app for generating QR codes with custom styles, color controls, and optional center logo uploads.

## Project Structure

```text
.
├── Dockerfile
├── README.md
├── deploy/
│   └── nginx/
│       └── default.conf
└── public/
    ├── index.html
    └── assets/
        ├── css/
        │   └── styles.css
        └── js/
            └── app.js
```

## Features

- Configurable QR content, size, margin, and error correction level
- Custom dot/corner styles and foreground/background colors
- Optional logo upload with scalable padding
- Download as PNG or SVG

## Local Development

This app is static and can be served by any HTTP server.

### Option 1: Python

```bash
python3 -m http.server 8000 --directory public
```

Open `http://localhost:8000`.

### Option 2: Docker

```bash
docker build -t qr-code-maker .
docker run --rm -p 8080:8080 qr-code-maker
```

Open `http://localhost:8080`.

## Production Deployment

This repository is organized for container-based deployment using unprivileged Nginx.

### Build and run

```bash
docker build -t qr-code-maker:latest .
docker run -d --name qr-code-maker -p 8080:8080 qr-code-maker:latest
```

### Container details

- Base image: `nginxinc/nginx-unprivileged:stable-alpine`
- Static files served from `/usr/share/nginx/html`
- App listens on port `8080`
- Includes container `HEALTHCHECK`

## Notes

- The app currently depends on `qr-code-styling` from a pinned CDN URL.
- For stricter production environments, vendor this library locally and serve it from `public/assets/vendor/`.
