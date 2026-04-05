# -----------------------------------------------------------------------------
# modules/sg — 보안 그룹
# - ALB SG: 80/443 인터넷 인바운드
# - ECS Gateway SG: ALB에서 gateway_port만 수신
# -----------------------------------------------------------------------------

# ── ALB 보안 그룹 ─────────────────────────────────────────────────────────────
resource "aws_security_group" "alb" {
  name        = "${var.project}-${var.env}-sg-alb"
  description = "ALB 인바운드: HTTP(80), HTTPS(443)"
  vpc_id      = var.vpc_id

  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = merge(var.tags, {
    Name = "${var.project}-${var.env}-sg-alb"
  })
}

# ── ECS Gateway 보안 그룹 ─────────────────────────────────────────────────────
resource "aws_security_group" "ecs_gateway" {
  name        = "${var.project}-${var.env}-sg-ecs-gateway"
  description = "ECS svc-gateway: ALB → gateway_port"
  vpc_id      = var.vpc_id

  ingress {
    description     = "From ALB"
    from_port       = var.gateway_port
    to_port         = var.gateway_port
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = merge(var.tags, {
    Name = "${var.project}-${var.env}-sg-ecs-gateway"
  })
}
