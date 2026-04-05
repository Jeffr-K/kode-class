# -----------------------------------------------------------------------------
# modules/ecr — 서비스별 ECR 리포지토리
# - 이미지 스캔, 수명 주기 정책, 리포지토리 정책 포함
# -----------------------------------------------------------------------------

resource "aws_ecr_repository" "services" {
  for_each = var.enabled ? toset(var.services) : toset([])

  name                 = "${var.project}/${var.env}/${each.value}"
  image_tag_mutability = var.image_tag_mutability

  image_scanning_configuration {
    scan_on_push = var.scan_on_push
  }

  tags = merge(var.tags, {
    Name    = "${var.project}/${var.env}/${each.value}"
    Service = each.value
  })
}

# ── 수명 주기 정책 ─────────────────────────────────────────────────────────────
# 1) 태그 없는 이미지: N일 이후 삭제
# 2) 태그 있는 이미지: 최신 N개만 보존
resource "aws_ecr_lifecycle_policy" "services" {
  for_each = var.enabled ? toset(var.services) : toset([])

  repository = aws_ecr_repository.services[each.value].name

  policy = jsonencode({
    rules = [
      {
        rulePriority = 1
        description  = "태그 없는 이미지 ${var.lifecycle_untagged_days}일 후 삭제"
        selection = {
          tagStatus   = "untagged"
          countType   = "sinceImagePushed"
          countUnit   = "days"
          countNumber = var.lifecycle_untagged_days
        }
        action = { type = "expire" }
      },
      {
        rulePriority = 2
        description  = "태그 있는 이미지 최신 ${var.lifecycle_tagged_count}개 보존"
        selection = {
          tagStatus     = "tagged"
          tagPrefixList = ["v", "release-", var.env]
          countType     = "imageCountMoreThan"
          countNumber   = var.lifecycle_tagged_count
        }
        action = { type = "expire" }
      }
    ]
  })
}

# ── 리포지토리 정책 ────────────────────────────────────────────────────────────
# ECS 태스크 실행 역할이 이미지를 pull할 수 있도록 허용
resource "aws_ecr_repository_policy" "services" {
  for_each = var.enabled ? toset(var.services) : toset([])

  repository = aws_ecr_repository.services[each.value].name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "AllowECSPull"
        Effect = "Allow"
        Principal = {
          Service = "ecs-tasks.amazonaws.com"
        }
        Action = [
          "ecr:GetDownloadUrlForLayer",
          "ecr:BatchGetImage",
          "ecr:BatchCheckLayerAvailability",
        ]
      },
      {
        Sid    = "AllowCICD"
        Effect = "Allow"
        Principal = {
          # CI/CD 파이프라인에서 push 가능하도록
          # 실제 배포 시 IAM User/Role ARN으로 교체
          AWS = "*"
        }
        Action = [
          "ecr:GetAuthorizationToken",
          "ecr:InitiateLayerUpload",
          "ecr:UploadLayerPart",
          "ecr:CompleteLayerUpload",
          "ecr:PutImage",
        ]
      }
    ]
  })
}
