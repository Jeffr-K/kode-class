# -----------------------------------------------------------------------------
# dev/iam — IAM 모듈 호출 (cloudwatch에 의존하여 ARN 획득)
# -----------------------------------------------------------------------------

include "root" {
  path = find_in_parent_folders()
}

locals {
  env_vars = read_terragrunt_config(find_in_parent_folders("env.hcl"))
  env      = local.env_vars.locals
}

dependency "cloudwatch" {
  config_path = "../cloudwatch"

  mock_outputs = {
    log_group_arns = { "svc-gateway" = "arn:aws:logs:ap-northeast-2:000000000000:log-group:*" }
  }
  mock_outputs_allowed_terraform_commands = ["validate", "plan"]
}

terraform {
  source = "../../../modules/iam"
}

inputs = {
  project = local.env.project
  env     = local.env.env

  s3_bucket_arns = [
    "arn:aws:s3:::${local.env.project}-${local.env.env}-*",
    "arn:aws:s3:::${local.env.project}-${local.env.env}-*/*",
  ]

  cloudwatch_log_group_arns = concat(
    values(dependency.cloudwatch.outputs.log_group_arns),
    [for arn in values(dependency.cloudwatch.outputs.log_group_arns) : "${arn}:*"]
  )

  tags = local.env.tags
}
