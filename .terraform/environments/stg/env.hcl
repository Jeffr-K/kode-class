# -----------------------------------------------------------------------------
# STG 환경 변수
# -----------------------------------------------------------------------------
locals {
  env     = "stg"
  project = "kode-class"
  region  = "ap-northeast-2"

  # VPC
  vpc_cidr             = "10.20.0.0/16"
  public_subnet_cidrs  = ["10.20.1.0/24", "10.20.2.0/24"]
  private_subnet_cidrs = ["10.20.11.0/24", "10.20.12.0/24"]
  availability_zones   = ["ap-northeast-2a", "ap-northeast-2c"]

  # ECS
  gateway_image  = "kode-class/svc-gateway:stg"
  gateway_cpu    = 512
  gateway_memory = 1024
  gateway_port   = 8080
  desired_count  = 1

  # CloudWatch
  log_retention_days = 14

  # Tags
  tags = {
    Project     = "kode-class"
    Environment = "stg"
    ManagedBy   = "terragrunt"
  }
}
