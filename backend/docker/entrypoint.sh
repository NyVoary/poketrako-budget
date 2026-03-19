#!/bin/sh
set -e

# Only run composer install if vendor is empty or composer.lock changed
if [ ! -f vendor/autoload.php ] || [ composer.lock -nt vendor/autoload.php ]; then
    echo "==> Installing Composer dependencies..."
    composer install --no-interaction --prefer-dist --optimize-autoloader
else
    echo "==> Vendor up to date, skipping composer install."
fi

echo "==> Setting storage permissions..."
chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache

echo "==> Running migrations..."
php artisan migrate --force --no-interaction 2>/dev/null || true

echo "==> Starting PHP-FPM..."
exec php-fpm
