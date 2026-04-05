variable "project" {
  description = "프로젝트 이름"
  type        = string
}

variable "env" {
  description = "배포 환경 (dev/stg/prd)"
  type        = string
}

variable "services" {
  description = "로그 그룹을 생성할 서비스 이름 목록"
  type        = list(string)
  default     = ["svc-gateway", "svc-course", "svc-feedback", "svc-order"]
}

variable "log_retention_days" {
  description = "로그 보존 기간 (일)"
  type        = number
  default     = 7
}

variable "tags" {
  description = "공통 태그"
  type        = map(string)
  default     = {}
}
