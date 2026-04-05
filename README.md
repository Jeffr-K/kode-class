# kode-class

온라인 강의 플랫폼 백엔드 모노레포. NestJS 마이크로서비스 + Terragrunt/LocalStack 인프라 + LGTM 모니터링 스택으로 구성됩니다.

---

## 아키텍처

```
                        ┌─────────────────────────────────────────┐
                        │            LocalStack :4566              │
                        │  VPC · SG · ECS Fargate · IAM           │
                        │  CloudWatch Logs · S3 · DynamoDB        │
                        └─────────────────────────────────────────┘
                                         ▲
                              Terragrunt / Terraform
                                         │
          ┌──────────────────────────────┼──────────────────────────────┐
          │                              │                              │
   .terraform/environments/        .terraform/modules/          monitoring/
   dev / stg / prd                 vpc, sg, iam                 Prometheus
   (terragrunt.hcl)                ecs, cloudwatch              Loki · Tempo
                                                                 Grafana

  apps/
  ├── svc-gateway     API Gateway (NestJS)
  ├── svc-course      강의 서비스
  ├── svc-feedback    피드백 서비스
  └── svc-order       주문 서비스
```

---

## 디렉터리 구조

```
kode-class/
├── apps/
│   ├── svc-gateway/
│   ├── svc-course/
│   ├── svc-feedback/
│   └── svc-order/
├── .terraform/                         # IaC 루트 (Terraform/Terragrunt)
│   ├── environments/
│   │   ├── terragrunt.hcl              # 루트: Provider, Remote State (LocalStack)
│   │   ├── dev/
│   │   │   ├── env.hcl                 # dev 환경 변수
│   │   │   ├── vpc/terragrunt.hcl
│   │   │   ├── sg/terragrunt.hcl
│   │   │   ├── cloudwatch/terragrunt.hcl
│   │   │   ├── iam/terragrunt.hcl
│   │   │   └── ecs/terragrunt.hcl
│   │   ├── stg/env.hcl
│   │   └── prd/env.hcl
│   └── modules/
│       ├── vpc/        VPC · 서브넷 · IGW · NAT GW(조건부)
│       ├── sg/         ALB · ECS 보안 그룹
│       ├── iam/        ECS 실행 역할 · 태스크 역할 (S3, CW)
│       ├── ecs/        Fargate 클러스터 · svc-gateway 서비스
│       └── cloudwatch/ 로그 그룹 · 메트릭 필터 · 알람
├── monitoring/                         # LGTM 모니터링 스택
│   ├── docker-compose.yml
│   ├── prometheus/prometheus.yml
│   ├── loki/loki-config.yml
│   ├── tempo/tempo-config.yml
│   ├── promtail/promtail-config.yml
│   ├── grafana/datasources/datasource.yml
│   └── cloudwatch-exporter/config.yml
└── docker-compose.yml                  # 로컬 개발용 (MySQL)
```

---

## 사전 준비

| 도구 | 최소 버전 | 설치 |
|------|-----------|------|
| Terraform | >= 1.5.0 | `brew install terraform` |
| Terragrunt | >= 0.58.0 | `brew install terragrunt` |
| LocalStack CLI | >= 3.0 | `brew install localstack` |
| AWS CLI | >= 2.0 | `brew install awscli` |
| Docker | 최신 | Docker Desktop |

> LocalStack Community 버전 기준으로 작성되었습니다.  
> NAT Gateway는 Community 미지원으로 기본값 `false`입니다.

---

## 빠른 시작

### 1. LocalStack 시작

```bash
localstack start -d
# 상태 확인
localstack status
```

### 2. Terraform Remote State 사전 생성

```bash
# tfstate S3 버킷
aws --endpoint-url=http://localhost:4566 \
    --region ap-northeast-2 \
    s3 mb s3://kode-class-tfstate-dev

# tfstate 잠금용 DynamoDB 테이블
aws --endpoint-url=http://localhost:4566 \
    --region ap-northeast-2 \
    dynamodb create-table \
    --table-name kode-class-tflock-dev \
    --attribute-definitions AttributeName=LockID,AttributeType=S \
    --key-schema AttributeName=LockID,KeyType=HASH \
    --billing-mode PAY_PER_REQUEST
```

### 3. 인프라 배포

```bash
cd .terraform/environments/dev

# 전체 미리보기 (의존성 그래프 자동 정렬)
terragrunt run-all plan

# 전체 배포
terragrunt run-all apply
```

#### 모듈별 개별 배포 순서

```bash
cd .terraform/environments/dev/cloudwatch && terragrunt apply
cd .terraform/environments/dev/vpc        && terragrunt apply
cd .terraform/environments/dev/sg         && terragrunt apply
cd .terraform/environments/dev/iam        && terragrunt apply
cd .terraform/environments/dev/ecs        && terragrunt apply
```

### 4. 인프라 확인

```bash
# ECS 클러스터
aws --endpoint-url=http://localhost:4566 ecs list-clusters

# CloudWatch 로그 그룹
aws --endpoint-url=http://localhost:4566 logs describe-log-groups

# IAM 역할
aws --endpoint-url=http://localhost:4566 iam list-roles
```

---

## 모니터링 스택 (LGTM)

```bash
cd monitoring
docker compose up -d
```

| 서비스 | URL | 계정 |
|--------|-----|------|
| Grafana | http://localhost:3000 | admin / admin |
| Prometheus | http://localhost:9090 | - |
| Loki | http://localhost:3100 | - |
| Tempo | http://localhost:3200 | - |

### 데이터 흐름

```
NestJS 서비스
  │── /metrics (Prometheus 스크레이핑)
  │── stdout JSON 로그 (Promtail → Loki)
  └── OpenTelemetry trace (→ Tempo :4317/4318)

LocalStack CloudWatch
  └── CloudWatch Exporter → Prometheus → Grafana
```

Grafana 데이터소스는 `monitoring/grafana/datasources/datasource.yml`로 자동 프로비저닝됩니다.

---

## 로컬 개발 환경

```bash
# 앱 서비스용 MySQL 실행
docker compose up -d

# 전체 앱 개발 서버
pnpm dev
```

---

## 환경별 변수

| 변수 | dev | stg | prd |
|------|-----|-----|-----|
| VPC CIDR | 10.10.0.0/16 | 10.20.0.0/16 | 10.30.0.0/16 |
| Gateway CPU | 256 | 512 | 1024 |
| Gateway Memory | 512 MiB | 1024 MiB | 2048 MiB |
| 로그 보존 | 7일 | 14일 | 90일 |
| 태스크 수 | 1 | 1 | 2 |
| NAT Gateway | false | false | true |

환경 변수는 `.terraform/environments/{env}/env.hcl`에서 관리됩니다.
