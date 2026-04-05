# -----------------------------------------------------------------------------
# modules/ecs — ECS Fargate 클러스터 및 svc-gateway 서비스
# LocalStack Community 미지원 → enabled=false 시 리소스 생성 건너뜀
# -----------------------------------------------------------------------------

resource "aws_ecs_cluster" "this" {
  count = var.enabled ? 1 : 0

  name = "${var.project}-${var.env}"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }

  tags = merge(var.tags, {
    Name = "${var.project}-${var.env}-cluster"
  })
}

resource "aws_ecs_task_definition" "gateway" {
  count = var.enabled ? 1 : 0

  family                   = "${var.project}-${var.env}-svc-gateway"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = var.gateway_cpu
  memory                   = var.gateway_memory
  execution_role_arn       = var.task_execution_role_arn
  task_role_arn            = var.task_role_arn

  container_definitions = jsonencode([
    {
      name      = "svc-gateway"
      image     = var.gateway_image
      essential = true

      portMappings = [
        {
          containerPort = var.gateway_port
          hostPort      = var.gateway_port
          protocol      = "tcp"
        }
      ]

      environment = [
        { name = "NODE_ENV", value = var.env },
        { name = "PORT", value = tostring(var.gateway_port) },
        { name = "AWS_REGION", value = var.region },
      ]

      logConfiguration = {
        logDriver = "awslogs"
        options = {
          "awslogs-group"         = var.log_group_name
          "awslogs-region"        = var.region
          "awslogs-stream-prefix" = "ecs"
        }
      }

      healthCheck = {
        command     = ["CMD-SHELL", "curl -f http://localhost:${var.gateway_port}/health || exit 1"]
        interval    = 30
        timeout     = 5
        retries     = 3
        startPeriod = 60
      }
    }
  ])

  tags = merge(var.tags, {
    Name    = "${var.project}-${var.env}-svc-gateway-td"
    Service = "svc-gateway"
  })
}

resource "aws_ecs_service" "gateway" {
  count = var.enabled ? 1 : 0

  name            = "${var.project}-${var.env}-svc-gateway"
  cluster         = aws_ecs_cluster.this[0].id
  task_definition = aws_ecs_task_definition.gateway[0].arn
  desired_count   = var.desired_count
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = var.private_subnet_ids
    security_groups  = var.security_group_ids
    assign_public_ip = false
  }

  deployment_minimum_healthy_percent = 50
  deployment_maximum_percent         = 200

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  lifecycle {
    ignore_changes = [desired_count, task_definition]
  }

  tags = merge(var.tags, {
    Name    = "${var.project}-${var.env}-svc-gateway"
    Service = "svc-gateway"
  })
}
