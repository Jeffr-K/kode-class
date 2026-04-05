variable "enabled" {
  description = "ECS 리소스 생성 여부 (LocalStack Community 미지원 — 로컬 기본값 false)"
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

variable "region" {
  description = "AWS 리전"
  type        = string
  default     = "ap-northeast-2"
}

variable "vpc_id" {
  description = "VPC ID"
  type        = string
}

variable "private_subnet_ids" {
  description = "ECS 태스크가 배포될 프라이빗 서브넷 ID 목록"
  type        = list(string)
}

variable "security_group_ids" {
  description = "ECS 서비스에 연결할 보안 그룹 ID 목록"
  type        = list(string)
}

variable "task_execution_role_arn" {
  description = "ECS 태스크 실행 역할 ARN"
  type        = string
}

variable "task_role_arn" {
  description = "ECS 태스크 역할 ARN (S3, CloudWatch 접근)"
  type        = string
}

# Gateway 서비스 설정
variable "gateway_image" {
  description = "게이트웨이 컨테이너 이미지"
  type        = string
}

variable "gateway_cpu" {
  description = "게이트웨이 태스크 CPU 유닛 (1 vCPU = 1024)"
  type        = number
  default     = 256
}

variable "gateway_memory" {
  description = "게이트웨이 태스크 메모리 (MiB)"
  type        = number
  default     = 512
}

variable "gateway_port" {
  description = "게이트웨이 컨테이너 포트"
  type        = number
  default     = 8080
}

variable "desired_count" {
  description = "ECS 서비스 태스크 수"
  type        = number
  default     = 1
}

variable "log_group_name" {
  description = "CloudWatch 로그 그룹 이름"
  type        = string
}

variable "tags" {
  description = "공통 태그"
  type        = map(string)
  default     = {}
}
