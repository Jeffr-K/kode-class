output "repository_urls" {
  description = "서비스별 ECR 리포지토리 URL 맵"
  value       = { for k, v in aws_ecr_repository.services : k => v.repository_url }
}

output "repository_arns" {
  description = "서비스별 ECR 리포지토리 ARN 맵"
  value       = { for k, v in aws_ecr_repository.services : k => v.arn }
}

output "registry_id" {
  description = "ECR 레지스트리 ID"
  value       = length(aws_ecr_repository.services) > 0 ? values(aws_ecr_repository.services)[0].registry_id : ""
}

output "gateway_repository_url" {
  description = "svc-gateway ECR 리포지토리 URL (disabled 시 빈 문자열)"
  value       = try(aws_ecr_repository.services["svc-gateway"].repository_url, "")
}
