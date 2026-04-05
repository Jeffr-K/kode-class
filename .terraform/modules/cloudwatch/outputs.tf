output "log_group_names" {
  description = "서비스별 CloudWatch 로그 그룹 이름 맵"
  value       = { for k, v in aws_cloudwatch_log_group.services : k => v.name }
}

output "log_group_arns" {
  description = "서비스별 CloudWatch 로그 그룹 ARN 맵"
  value       = { for k, v in aws_cloudwatch_log_group.services : k => v.arn }
}

output "gateway_log_group_name" {
  description = "Gateway 서비스 로그 그룹 이름"
  value       = try(aws_cloudwatch_log_group.services["svc-gateway"].name, "")
}
