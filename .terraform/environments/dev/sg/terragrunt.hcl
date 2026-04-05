# -----------------------------------------------------------------------------
# dev/sg — Security Group 모듈 호출 (vpc에 의존)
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
    vpc_id = "vpc-mock-00000000"
  }
  mock_outputs_allowed_terraform_commands = ["validate", "plan"]
}

terraform {
  source = "../../../modules/sg"
}

inputs = {
  project      = local.env.project
  env          = local.env.env
  vpc_id       = dependency.vpc.outputs.vpc_id
  gateway_port = local.env.gateway_port
  tags         = local.env.tags
}
