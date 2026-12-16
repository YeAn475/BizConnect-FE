# ============================================================
# BizConnect 프론트엔드 이미지 (React 빌드 결과 + Nginx)
#   빌드: docker build -t bizconnect-fe:latest .
# ============================================================

# 1단계: 빌드 (Vite 8 은 Node 20.19+ / 22.12+ 필요)
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# 2단계: Nginx 로 정적 파일 제공 + /api, /ws 를 백엔드로 전달
FROM nginx:1.28-alpine

ENV TZ=Asia/Seoul
RUN apk add --no-cache tzdata

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
