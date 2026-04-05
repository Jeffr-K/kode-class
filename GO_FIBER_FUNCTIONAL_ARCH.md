# 🚀 Go + Fiber 기반의 함수형 아키텍처 설계 (svc-auth 전환 제안)

이 문서는 현재 TypeScript(NestJS + Effect-TS)로 구현된 서비스를 Go 언어와 Fiber 프레임워크를 사용하여 **함수형 아키텍처**로 재설계할 때의 구체적인 구현 가이드를 담고 있습니다.

---

## 1. 프로젝트 구조 (Go Standard)

Go 모노레포 또는 마이크로서비스에서는 다음과 같은 구조를 권장합니다.

```text
.
├── cmd/
│   └── main.go           # 서버 진입점 (Wiring)
├── internal/
│   ├── application/      # Service (비즈니스 로직)
│   ├── domain/           # Entity, Repository Interface
│   └── infrastructure/
│       ├── adapters/
│       │   ├── in/       # Fiber Controller (Router)
│       │   └── out/      # Database (GORM, Redis) Adapter
│       └── auth/         # JWT, Permify Middleware
└── go.mod
```

---

## 2. 상세 구현 설계

### 🛠️ 1) Router & Controller (Inbound Adapter)

Fiber는 별도의 Router 파일에서 모든 경로를 한눈에 관리합니다.

```go
// internal/infrastructure/adapters/in/router.go
func SetupRoutes(app *fiber.App, handler *AuthHandler) {
    auth := app.Group("/api/v1/auth")
    
    auth.Post("/login", handler.Login)
    auth.Delete("/logout", PermissionCheck("logout"), handler.Logout)
}

// internal/infrastructure/adapters/in/auth_controller.go
type AuthHandler struct {
    service application.AuthService
}

func (h *AuthHandler) Login(c *fiber.Ctx) error {
    var req LoginDto
    if err := c.BodyParser(&req); err != nil {
        return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
    }

    // 서비스 호출 및 결과 처리 (Functional하게 처리 가능)
    return h.service.Login(req.Email, req.Password).
        Match(
            func(resp LoginResponse) error { return c.Status(201).JSON(resp) },
            func(err error) error { return c.Status(401).JSON(fiber.Map{"error": err.Error()}) },
        ).Unwrap()
}
```

### 💾 2) Repository Interface & Adapter (Outbound Adapter)

도메인 레이어는 인터페이스(Port)만 알며, 실제 구현(Adapter)은 인프라 레이어에 둡니다.

```go
// internal/domain/repositories/credential_repository.go (Port)
type CredentialRepository interface {
    FindByEmail(email string) mo.Result[Credential]
    Save(c Credential) mo.Result[Credential]
}

// internal/infrastructure/adapters/out/gorm_repo_adapter.go (Adapter)
type GormCredentialRepo struct {
    db *gorm.DB
}

func (r *GormCredentialRepo) FindByEmail(email string) mo.Result[Credential] {
    var cred Credential
    err := r.db.Where("email = ?", email).First(&cred).Error
    if err != nil {
        return mo.Err[Credential](err)
    }
    return mo.Ok(cred)
}
```

### 🧪 3) Application Service (Business Logic)

의존성 주입은 생성자를 통해 명시적으로 수행합니다.

```go
// internal/application/auth_service.go
type AuthServiceImpl struct {
    repo domain.CredentialRepository
    jwt  JwtPort
}

func NewAuthService(repo domain.CredentialRepository, jwt JwtPort) *AuthServiceImpl {
    return &AuthServiceImpl{repo: repo, jwt: jwt}
}
```

### 🔌 4) Main Entry Point (Wiring)

NestJS의 모듈 시스템 역할을 Go의 `main.go`에서 수동으로 수행하여 가시성을 높입니다.

```go
// cmd/main.go
func main() {
    app := fiber.New()
    db := InitDatabase()

    // 의존성 조립 (Manual DI)
    repo := &adapters_out.GormCredentialRepo{db: db}
    service := application.NewAuthService(repo, jwtAdapter)
    handler := &adapters_in.AuthHandler{service: service}

    // 라우트 설정
    adapters_in.SetupRoutes(app, handler)

    log.Fatal(app.Listen(":3000"))
}
```

---

## 3. 요약 및 장점

1. **명시적 라우팅**: 어떤 요청이 어떤 함수로 가는지 한 파일에서 즉시 확인 가능합니다.
2. **유연한 의존성 주입**: 복잡한 DI 프레임워크 없이도 인터페이스를 통해 테스트와 구현 교체가 매우 쉽습니다. (Go의 Duck Typing 활용)
3. **지연 없는 에러 처리**: `mo.Result`를 통해 `Effect-TS`에서 누리던 함수형 에러 핸들링의 장점을 그대로 가져갑니다.
4. **컴파일 속도와 안정성**: NestJS의 리플렉션(Reflection)이나 런타임 의존성 에러 없이, 모든 연결 오류를 컴파일 타임에 잡아낼 수 있습니다.
