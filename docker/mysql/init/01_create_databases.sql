CREATE DATABASE IF NOT EXISTS svc_gateway CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS svc_order CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS svc_feedback CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS svc_payment CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

GRANT ALL PRIVILEGES ON svc_gateway.* TO 'kode'@'%';
GRANT ALL PRIVILEGES ON svc_order.* TO 'kode'@'%';
GRANT ALL PRIVILEGES ON svc_feedback.* TO 'kode'@'%';
GRANT ALL PRIVILEGES ON svc_payment.* TO 'kode'@'%';

FLUSH PRIVILEGES;
