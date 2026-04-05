# -----------------------------------------------------------------------------
# modules/cloudwatch — CloudWatch 로그 그룹
# 서비스별 로그 그룹을 생성하고 보존 기간을 설정합니다.
# -----------------------------------------------------------------------------

resource "aws_cloudwatch_log_group" "services" {
  for_each = toset(var.services)

  name              = "/ecs/${var.project}/${var.env}/${each.value}"
  retention_in_days = var.log_retention_days

  tags = merge(var.tags, {
    Name    = "/ecs/${var.project}/${var.env}/${each.value}"
    Service = each.value
  })
}

# ── 메트릭 필터: 에러 카운트 ──────────────────────────────────────────────────
resource "aws_cloudwatch_log_metric_filter" "error_count" {
  for_each = toset(var.services)

  name           = "${var.project}-${var.env}-${each.value}-error-count"
  pattern        = "{ $.level = \"ERROR\" }"
  log_group_name = aws_cloudwatch_log_group.services[each.value].name

  metric_transformation {
    name          = "ErrorCount"
    namespace     = "${var.project}/${var.env}/${each.value}"
    value         = "1"
    default_value = "0"
    unit          = "Count"
  }
}

# ── 알람: 에러 임계치 초과 시 ─────────────────────────────────────────────────
resource "aws_cloudwatch_metric_alarm" "error_alarm" {
  for_each = toset(var.services)

  alarm_name          = "${var.project}-${var.env}-${each.value}-error-alarm"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 1
  metric_name         = "ErrorCount"
  namespace           = "${var.project}/${var.env}/${each.value}"
  period              = 60
  statistic           = "Sum"
  threshold           = 5
  alarm_description   = "${each.value} 서비스에서 1분 내 에러 5회 초과"

  tags = merge(var.tags, {
    Service = each.value
  })
}
