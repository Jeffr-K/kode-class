# -----------------------------------------------------------------------------
# Root Terragrunt 설정
# 모든 하위 모듈이 find_in_parent_folders()로 이 파일을 참조합니다.
# LocalStack 엔드포인트: http://localhost:4566
# -----------------------------------------------------------------------------

locals {
  # 현재 환경 디렉터리에서 env.hcl을 읽어 공통 변수 제공
  env_vars = read_terragrunt_config(find_in_parent_folders("env.hcl"))
  env      = local.env_vars.locals.env
  region   = local.env_vars.locals.region
  project  = local.env_vars.locals.project

  # LocalStack 엔드포인트 (로컬 개발 시 사용)
  localstack_endpoint = "http://localhost:4566"
}

# -----------------------------------------------------------------------------
# Remote State: LocalStack S3 버킷에 tfstate 저장
# -----------------------------------------------------------------------------
remote_state {
  backend = "s3"
  config = {
    bucket         = "${local.project}-tfstate-${local.env}"
    key            = "${path_relative_to_include()}/terraform.tfstate"
    region         = local.region
    encrypt        = false # LocalStack은 암호화 미지원
    dynamodb_table = "${local.project}-tflock-${local.env}"

    # LocalStack 엔드포인트 오버라이드
    endpoint                      = local.localstack_endpoint
    skip_credentials_validation   = true
    skip_metadata_api_check       = true
    skip_region_validation        = true
    skip_requesting_account_id    = true
    force_path_style              = true
    use_lockfile                  = false

    # dynamodb_endpoint는 deprecated → endpoints 블록으로 대체
    endpoints = {
      dynamodb = local.localstack_endpoint
    }
  }
  generate = {
    path      = "backend.tf"
    if_exists = "overwrite_terragrunt"
  }
}

# -----------------------------------------------------------------------------
# AWS Provider 공통 설정 (LocalStack 엔드포인트 전체 오버라이드)
# -----------------------------------------------------------------------------
generate "provider" {
  path      = "provider.tf"
  if_exists = "overwrite_terragrunt"
  contents  = <<-EOF
    terraform {
      required_version = ">= 1.5.0"
      required_providers {
        aws = {
          source  = "hashicorp/aws"
          version = "~> 5.0"
        }
      }
    }

    provider "aws" {
      region                      = "${local.region}"
      access_key                  = "test"
      secret_key                  = "test"
      skip_credentials_validation = true
      skip_metadata_api_check     = true
      skip_region_validation      = true
      skip_requesting_account_id  = true

      endpoints {
        ec2            = "${local.localstack_endpoint}"
        ecs            = "${local.localstack_endpoint}"
        iam            = "${local.localstack_endpoint}"
        s3             = "${local.localstack_endpoint}"
        cloudwatch     = "${local.localstack_endpoint}"
        logs           = "${local.localstack_endpoint}"
        dynamodb       = "${local.localstack_endpoint}"
        sts            = "${local.localstack_endpoint}"
        route53        = "${local.localstack_endpoint}"
        acm            = "${local.localstack_endpoint}"
        elasticache    = "${local.localstack_endpoint}"
        rds            = "${local.localstack_endpoint}"
        ecr            = "${local.localstack_endpoint}"
        elbv2          = "${local.localstack_endpoint}"
      }
    }
  EOF
}

# -----------------------------------------------------------------------------
# 하위 모듈 공통 inputs (env_vars를 통해 환경 변수 전달)
# -----------------------------------------------------------------------------
inputs = merge(
  local.env_vars.locals,
  {
    localstack_endpoint = local.localstack_endpoint
  }
)
