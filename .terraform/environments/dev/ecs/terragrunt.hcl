# -----------------------------------------------------------------------------
# dev/ecs — ECS Fargate 모듈 호출 (vpc, sg, iam, cloudwatch에 의존)
# -----------------------------------------------------------------------------

include "root" {
  path = find_in_parent_folders()
}

locals {
  env_vars = read_terragrunt_config(find_in_parent_folders("env.hcl"))
  env      = local.env_vars.locals
}

dependency "vpc" {
  config_path = "../vpc"

  mock_outputs = {
    vpc_id             = "vpc-mock-00000000"
    private_subnet_ids = ["subnet-mock-0001", "subnet-mock-0002"]
  }
  mock_outputs_allowed_terraform_commands = ["validate", "plan"]
}

dependency "sg" {
  config_path = "../sg"

  mock_outputs = {
    ecs_gateway_sg_id = "sg-mock-00000000"
  }
  mock_outputs_allowed_terraform_commands = ["validate", "plan"]
}

dependency "iam" {
  config_path = "../iam"

  mock_outputs = {
    task_execution_role_arn = "arn:aws:iam::000000000000:role/mock-execution-role"
    task_role_arn           = "arn:aws:iam::000000000000:role/mock-task-role"
  }
  mock_outputs_allowed_terraform_commands = ["validate", "plan"]
}

dependency "cloudwatch" {
  config_path = "../cloudwatch"

  mock_outputs = {
    gateway_log_group_name = "/ecs/kode-class/dev/svc-gateway"
  }
  mock_outputs_allowed_terraform_commands = ["validate", "plan"]
}

dependency "ecr" {
  config_path = "../ecr"

  mock_outputs = {
    gateway_repository_url = "000000000000.dkr.ecr.ap-northeast-2.localhost.localstack.cloud:4566/kode-class/dev/svc-gateway"
  }
  mock_outputs_allowed_terraform_commands = ["validate", "plan"]
}

terraform {
  source = "../../../modules/ecs"
}

inputs = {
  enabled    = false  # LocalStack Community ECS 미지원 — 실 AWS 배포 시 true로 변경
  project    = local.env.project
  env        = local.env.env
  region     = local.env.region
  vpc_id     = dependency.vpc.outputs.vpc_id

  private_subnet_ids      = dependency.vpc.outputs.private_subnet_ids
  security_group_ids      = [dependency.sg.outputs.ecs_gateway_sg_id]
  task_execution_role_arn = dependency.iam.outputs.task_execution_role_arn
  task_role_arn           = dependency.iam.outputs.task_role_arn
  log_group_name          = dependency.cloudwatch.outputs.gateway_log_group_name

  # ECR 활성화 시 리포지토리 URL 사용, 비활성화(로컬) 시 env.hcl 이미지 사용
  gateway_image  = coalesce(dependency.ecr.outputs.gateway_repository_url, local.env.gateway_image)
  gateway_cpu    = local.env.gateway_cpu
  gateway_memory = local.env.gateway_memory
  gateway_port   = local.env.gateway_port
  desired_count  = local.env.desired_count

  tags = local.env.tags
}
