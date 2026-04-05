# -----------------------------------------------------------------------------
# dev/cloudwatch — CloudWatch 로그 그룹 모듈 호출
# -----------------------------------------------------------------------------

include "root" {
  path = find_in_parent_folders()
}

locals {
  env_vars = read_terragrunt_config(find_in_parent_folders("env.hcl"))
  env      = local.env_vars.locals
}

terraform {
  source = "../../../modules/cloudwatch"
}

inputs = {
  project            = local.env.project
  env                = local.env.env
  services           = ["svc-gateway", "svc-course", "svc-feedback", "svc-order"]
  log_retention_days = local.env.log_retention_days
  tags               = local.env.tags
}
