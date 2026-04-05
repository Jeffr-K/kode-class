# -----------------------------------------------------------------------------
# PRD 환경 변수
# -----------------------------------------------------------------------------
locals {
  env     = "prd"
  project = "kode-class"
  region  = "ap-northeast-2"

  # VPC
  vpc_cidr             = "10.30.0.0/16"
  public_subnet_cidrs  = ["10.30.1.0/24", "10.30.2.0/24"]
  private_subnet_cidrs = ["10.30.11.0/24", "10.30.12.0/24"]
  availability_zones   = ["ap-northeast-2a", "ap-northeast-2c"]

  # ECS
  gateway_image  = "kode-class/svc-gateway:latest"
  gateway_cpu    = 1024
  gateway_memory = 2048
  gateway_port   = 8080
  desired_count  = 2

  # CloudWatch
  log_retention_days = 90

  # Tags
  tags = {
    Project     = "kode-class"
    Environment = "prd"
    ManagedBy   = "terragrunt"
  }
}
