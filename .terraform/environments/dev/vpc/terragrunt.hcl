# -----------------------------------------------------------------------------
# dev/vpc — VPC 모듈 호출
# -----------------------------------------------------------------------------

include "root" {
  path = find_in_parent_folders()
}

locals {
  env_vars = read_terragrunt_config(find_in_parent_folders("env.hcl"))
  env      = local.env_vars.locals
}

terraform {
  source = "../../../modules/vpc"
}

inputs = {
  project              = local.env.project
  env                  = local.env.env
  region               = local.env.region
  vpc_cidr             = local.env.vpc_cidr
  public_subnet_cidrs  = local.env.public_subnet_cidrs
  private_subnet_cidrs = local.env.private_subnet_cidrs
  availability_zones   = local.env.availability_zones
  tags                 = local.env.tags
}
