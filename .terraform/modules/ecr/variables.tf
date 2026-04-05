variable "enabled" {
  description = "ECR 리소스 생성 여부 (LocalStack Community 미지원 — 로컬 기본값 false)"
  type        = bool
  default     = false
}

variable "project" {
  description = "프로젝트 이름"
  type        = string
}

variable "env" {
  description = "배포 환경 (dev/stg/prd)"
  type        = string
}

variable "services" {
  description = "ECR 리포지토리를 생성할 서비스 이름 목록"
  type        = list(string)
  default     = ["svc-gateway", "svc-course", "svc-feedback", "svc-order"]
}

variable "image_tag_mutability" {
  description = "이미지 태그 변경 가능 여부 (MUTABLE | IMMUTABLE)"
  type        = string
  default     = "MUTABLE"
}

variable "scan_on_push" {
  description = "push 시 이미지 취약점 자동 스캔 여부"
  type        = bool
  default     = true
}

variable "lifecycle_untagged_days" {
  description = "태그 없는 이미지 보존 일수 (이후 자동 삭제)"
  type        = number
  default     = 7
}

variable "lifecycle_tagged_count" {
  description = "태그 있는 이미지 최대 보존 개수"
  type        = number
  default     = 10
}

variable "tags" {
  description = "공통 태그"
  type        = map(string)
  default     = {}
}
