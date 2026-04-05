# -----------------------------------------------------------------------------
# dev/ecr — ECR 리포지토리 모듈 호출
# ECS 배포 전 이미지가 있어야 하므로 ecs보다 먼저 apply
# -----------------------------------------------------------------------------

include "root" {
  path = find_in_parent_folders()
}

locals {
  env_vars = read_terragrunt_config(find_in_parent_folders("env.hcl"))
  env      = local.env_vars.locals
}

terraform {
  source = "../../../modules/ecr"
}

inputs = {
  enabled  = false  # LocalStack Community ECR 미지원 — 실 AWS 배포 시 true로 변경
  project  = local.env.project
  env      = local.env.env
  services = ["svc-gateway", "svc-course", "svc-feedback", "svc-order"]

  image_tag_mutability    = "MUTABLE"
  scan_on_push            = false
  lifecycle_untagged_days = 1
  lifecycle_tagged_count  = 5

  tags = local.env.tags
}
