# -----------------------------------------------------------------------------
# modules/iam — ECS 태스크 실행 역할 + 태스크 역할
#
# task_execution_role: ECS 에이전트가 ECR 이미지 pull, CloudWatch 로그 push
# task_role:           컨테이너 코드가 S3, CloudWatch에 직접 접근
# -----------------------------------------------------------------------------

# ── ECS Task Execution Role ───────────────────────────────────────────────────
resource "aws_iam_role" "task_execution" {
  name = "${var.project}-${var.env}-ecs-task-execution-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "ecs-tasks.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })

  tags = var.tags
}

# LocalStack은 AWS managed policy(arn:aws:iam::aws:policy/...)를 지원하지 않으므로
# AmazonECSTaskExecutionRolePolicy 내용을 인라인 정책으로 직접 정의
resource "aws_iam_role_policy" "task_execution_ecr" {
  name = "${var.project}-${var.env}-task-execution-policy"
  role = aws_iam_role.task_execution.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        # ECR 이미지 pull (AmazonECSTaskExecutionRolePolicy 포함 내용)
        Effect = "Allow"
        Action = [
          "ecr:GetAuthorizationToken",
          "ecr:BatchCheckLayerAvailability",
          "ecr:GetDownloadUrlForLayer",
          "ecr:BatchGetImage",
        ]
        Resource = "*"
      },
      {
        # CloudWatch Logs 쓰기 (AmazonECSTaskExecutionRolePolicy 포함 내용)
        Effect = "Allow"
        Action = [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents",
          "logs:DescribeLogGroups",
          "logs:DescribeLogStreams",
        ]
        Resource = var.cloudwatch_log_group_arns
      }
    ]
  })
}

# ── ECS Task Role (비즈니스 로직용) ─────────────────────────────────────────
resource "aws_iam_role" "task" {
  name = "${var.project}-${var.env}-ecs-task-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "ecs-tasks.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })

  tags = var.tags
}

# S3 접근 정책
resource "aws_iam_role_policy" "task_s3" {
  name = "${var.project}-${var.env}-task-s3"
  role = aws_iam_role.task.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "s3:GetObject",
          "s3:PutObject",
          "s3:DeleteObject",
          "s3:ListBucket",
        ]
        Resource = var.s3_bucket_arns
      }
    ]
  })
}

# CloudWatch Logs 접근 정책
resource "aws_iam_role_policy" "task_cloudwatch" {
  name = "${var.project}-${var.env}-task-cloudwatch"
  role = aws_iam_role.task.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "logs:CreateLogStream",
          "logs:PutLogEvents",
          "logs:DescribeLogStreams",
          "cloudwatch:PutMetricData",
        ]
        Resource = var.cloudwatch_log_group_arns
      }
    ]
  })
}
