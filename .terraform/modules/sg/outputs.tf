output "alb_sg_id" {
  description = "ALB 보안 그룹 ID"
  value       = aws_security_group.alb.id
}

output "ecs_gateway_sg_id" {
  description = "ECS Gateway 보안 그룹 ID"
  value       = aws_security_group.ecs_gateway.id
}
