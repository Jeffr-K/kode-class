output "task_execution_role_arn" {
  description = "ECS 태스크 실행 역할 ARN"
  value       = aws_iam_role.task_execution.arn
}

output "task_execution_role_name" {
  description = "ECS 태스크 실행 역할 이름"
  value       = aws_iam_role.task_execution.name
}

output "task_role_arn" {
  description = "ECS 태스크 역할 ARN (S3, CloudWatch 접근)"
  value       = aws_iam_role.task.arn
}

output "task_role_name" {
  description = "ECS 태스크 역할 이름"
  value       = aws_iam_role.task.name
}
