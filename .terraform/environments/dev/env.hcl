# -----------------------------------------------------------------------------
# DEV 환경 변수
# find_in_parent_folders("env.hcl")로 하위 모듈에서 참조됩니다.
# -----------------------------------------------------------------------------
locals {
  env     = "dev"
  project = "kode-class"
  region  = "ap-northeast-2"

  # VPC
  vpc_cidr            = "10.10.0.0/16"
  public_subnet_cidrs = ["10.10.1.0/24", "10.10.2.0/24"]
  private_subnet_cidrs = ["10.10.11.0/24", "10.10.12.0/24"]
  availability_zones  = ["ap-northeast-2a", "ap-northeast-2c"]

  # ECS
  gateway_image   = "kode-class/svc-gateway:latest"
  gateway_cpu     = 256
  gateway_memory  = 512
  gateway_port    = 8080
  desired_count   = 1

  # CloudWatch
  log_retention_days = 7

  # Tags
  tags = {
    Project     = "kode-class"
    Environment = "dev"
    ManagedBy   = "terragrunt"
  }
}
