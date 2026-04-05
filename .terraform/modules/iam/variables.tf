variable "project" {
  description = "프로젝트 이름"
  type        = string
}

variable "env" {
  description = "배포 환경 (dev/stg/prd)"
  type        = string
}

variable "s3_bucket_arns" {
  description = "ECS 태스크가 접근할 S3 버킷 ARN 목록"
  type        = list(string)
  default     = ["arn:aws:s3:::*"]
}

variable "cloudwatch_log_group_arns" {
  description = "ECS 태스크가 로그를 쓸 CloudWatch 로그 그룹 ARN 목록"
  type        = list(string)
  default     = ["arn:aws:logs:*:*:*"]
}

variable "tags" {
  description = "공통 태그"
  type        = map(string)
  default     = {}
}
