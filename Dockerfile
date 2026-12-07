# syntax=docker/dockerfile:1

FROM dunglas/frankenphp:1.14.0-php8.4-alpine AS php-base

WORKDIR /app

RUN sed -i 's|https://dl-cdn.alpinelinux.org|http://dl-cdn.alpinelinux.org|g' /etc/apk/repositories

RUN apk upgrade --no-cache \
    && apk add --no-cache \
        ca-certificates \
        curl \
        dos2unix \
        fontconfig \
        git \
        supervisor \
        unzip \
    && install-php-extensions \
        pdo_pgsql \
        pdo_sqlite \
        pgsql \
        gd \
        intl \
        opcache \
        sodium \
        soap \
        exif \
        imap \
        ldap \
        gettext \
        gmp \
        shmop \
        sockets \
        xsl \
        bz2 \
        zip \
        bcmath \
        pcntl

COPY --from=composer:2.7.6 /usr/bin/composer /usr/bin/composer

FROM php-base AS wayfinder-build

ENV APP_ENV=production \
    APP_DEBUG=false \
    APP_KEY=base64:bmV3LXJwbC1idWlsZC1vbmx5LWtleQ== \
    APP_URL=http://localhost \
    DB_CONNECTION=sqlite \
    DB_DATABASE=:memory: \
    CACHE_STORE=array \
    SESSION_DRIVER=array \
    QUEUE_CONNECTION=sync

COPY src/composer.json src/composer.lock ./
RUN composer install \
        --prefer-dist \
        --no-dev \
        --no-interaction \
        --no-progress \
        --no-scripts \
        --optimize-autoloader

COPY src/ ./

RUN mkdir -p \
        storage/framework/cache/data \
        storage/framework/sessions \
        storage/framework/views \
        storage/logs \
        bootstrap/cache

RUN composer dump-autoload --optimize --no-dev \
    && php artisan package:discover --ansi \
    && php artisan wayfinder:generate --with-form

FROM node:22.12.0-alpine AS frontend-build

WORKDIR /app

ARG VITE_APP_NAME="Starter"
ENV VITE_APP_NAME=${VITE_APP_NAME}
ENV VITE_SKIP_WAYFINDER=true

COPY src/package.json src/package-lock.json ./
RUN npm ci

COPY src/ ./
COPY --from=wayfinder-build /app/resources/js/actions ./resources/js/actions
COPY --from=wayfinder-build /app/resources/js/routes ./resources/js/routes
COPY --from=wayfinder-build /app/resources/js/wayfinder ./resources/js/wayfinder

RUN npm run build

FROM php-base AS runtime

COPY src/composer.json src/composer.lock ./
RUN composer install \
        --prefer-dist \
        --no-dev \
        --no-interaction \
        --no-progress \
        --no-scripts \
        --optimize-autoloader

COPY src/ ./

RUN mkdir -p \
        storage/framework/cache/data \
        storage/framework/sessions \
        storage/framework/views \
        storage/logs \
        bootstrap/cache

RUN composer dump-autoload --optimize --no-dev \
    && php artisan package:discover --ansi

COPY --from=frontend-build /app/public/build /app/public/build
COPY config/Caddyfile /etc/caddy/Caddyfile
COPY config/php.ini /usr/local/etc/php/conf.d/zz-starter.ini
COPY config/supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY startScript.sh /usr/local/bin/startScript.sh

RUN dos2unix /usr/local/bin/startScript.sh \
    && chmod +x /usr/local/bin/startScript.sh \
    && mkdir -p \
        /app/bootstrap/cache \
        /app/storage/app \
        /app/storage/framework/cache/data \
        /app/storage/framework/sessions \
        /app/storage/framework/views \
        /app/storage/logs \
        /data/caddy \
        /config/caddy \
    && touch /app/storage/logs/laravel.log \
    && chown -R www-data:www-data /app/storage /app/bootstrap/cache /data/caddy /config/caddy \
    && chmod -R 775 /app/storage /app/bootstrap/cache /data/caddy /config/caddy

EXPOSE 8000

USER www-data

ENTRYPOINT ["/usr/local/bin/startScript.sh"]
