variable "project" {
  description = "프로젝트 이름"
  type        = string
}

variable "env" {
  description = "배포 환경 (dev/stg/prd)"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID"
  type        = string
}

variable "gateway_port" {
  description = "게이트웨이 서비스 포트"
  type        = number
  default     = 8080
}

variable "tags" {
  description = "공통 태그"
  type        = map(string)
  default     = {}
}
