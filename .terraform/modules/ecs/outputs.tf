output "cluster_id" {
  description = "ECS 클러스터 ID"
  value       = var.enabled ? aws_ecs_cluster.this[0].id : ""
}

output "cluster_name" {
  description = "ECS 클러스터 이름"
  value       = var.enabled ? aws_ecs_cluster.this[0].name : ""
}

output "cluster_arn" {
  description = "ECS 클러스터 ARN"
  value       = var.enabled ? aws_ecs_cluster.this[0].arn : ""
}

output "gateway_service_name" {
  description = "Gateway ECS 서비스 이름"
  value       = var.enabled ? aws_ecs_service.gateway[0].name : ""
}

output "gateway_task_definition_arn" {
  description = "Gateway 태스크 정의 ARN"
  value       = var.enabled ? aws_ecs_task_definition.gateway[0].arn : ""
}
