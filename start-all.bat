@echo off
echo Starting ShopStream — all services...
echo.

echo [1/8] Starting Docker infrastructure (Postgres, Redis, Kafka)...
cd "D:\spring projects\shopstream"
docker-compose up -d
timeout /t 15

echo [2/8] Starting Service Registry (Eureka)...
start "Service Registry" cmd /k "cd /d D:\spring projects\shopstream\service-registry && mvn spring-boot:run"
timeout /t 25

echo [3/8] Starting API Gateway...
start "API Gateway" cmd /k "cd /d D:\spring projects\shopstream\api-gateway && mvn spring-boot:run"
timeout /t 10

echo [4/8] Starting Auth Service...
start "Auth Service" cmd /k "cd /d D:\spring projects\shopstream\auth-service && mvn spring-boot:run"
timeout /t 5

echo [5/8] Starting Product Service...
start "Product Service" cmd /k "cd /d D:\spring projects\shopstream\product-service && mvn spring-boot:run"
timeout /t 5

echo [6/8] Starting Order Service...
start "Order Service" cmd /k "cd /d D:\spring projects\shopstream\order-service && mvn spring-boot:run"
timeout /t 5

echo [7/8] Starting Inventory Service...
start "Inventory Service" cmd /k "cd /d D:\spring projects\shopstream\inventory-service && mvn spring-boot:run"
timeout /t 5

echo [8/8] Starting Payment Service...
start "Payment Service" cmd /k "cd /d D:\spring projects\shopstream\payment-service && mvn spring-boot:run"

@REM echo [9/8] Starting Frontend...
@REM start "Frontend" cmd /k "cd /d D:\spring projects\shopstream-ui && npm run dev"

echo.
echo All services launching. Check each window for "Started...Application" logs.
echo Eureka dashboard: http://localhost:8761
pause