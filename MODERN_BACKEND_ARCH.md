# 🚀 현대적 백엔드 아키텍처 설계 가이드 (Go & Rust 전환기)

이 문서는 TypeScript(NestJS + Effect-TS) 기반의 서비스를 고성능 언어인 **Go(Fiber)**와 **Rust(Axum)**로 전환할 때의 아키텍처 설계와 함수형 구현 패턴을 비교/정리합니다.

---

## 1. 개요: 왜 Go와 Rust인가?

* **Go (Simple & Practical)**: 레고 블록처럼 단순하고 명확하게 조립하는 손맛. 생산성과 속도의 황금 밸런스.
* **Rust (Ultimate Safety & Power)**: 컴파일러가 허용하는 한 "절대 죽지 않는" 완벽한 코드. 모든 기능이 함수형 패턴 (`Enum`, `Match`) 기반.

---

## 2. Go + Fiber: "실용적인 조립형"

Go는 제네릭을 활용하여 함수형의 장점을 취하면서도, 특유의 단순함을 유지합니다.

### 🧩 2.1 Router & Service (Go)

```go
// Router: 누구나 읽을 수 있는 명시성
app.Post("/login", func(c *fiber.Ctx) error {
    return service.Login(req).Match(
        func(r Response) error { return c.JSON(r) },
        func(err error) error { return c.Status(401).SendString(err.Error()) },
    ).Unwrap()
})
```

---

## 3. Rust + Axum: "완벽한 함수형 & 안전성"

러스트는 `Result`와 `Option`이 언어 자체에 녹아있어, `Effect-TS`에서 추구하던 에러 처리를 가장 완벽하게 지원합니다.

### 📁 3.1 프로젝트 구조 (Rust)

```text
.
├── src/
│   ├── main.rs          # 앱 진입점
│   ├── handlers/        # Controller (Axum Handlers)
│   ├── services/        # Application Logic (Traits)
│   ├── domain/          # Models & Repository Traits
│   └── infra/           # sqlx(DB), Redis Adapters
└── Cargo.toml
```

### 🧩 3.2 도메인 서비스 (Rust - 진짜 함수형의 맛)

Effect-TS의 `Effect.gen`과 거의 유사한 `async/await` 패턴을 사용하며, `match`를 통한 완벽한 분기 처리를 수행합니다.

```rust
// internal/application/auth_service.rs
pub async fn login(repo: impl Repository, req: LoginDto) -> Result<LoginResponse, AuthError> {
    // 1. 크리덴셜 조회 (Result Monad 사용)
    let cred = repo.find_by_email(&req.email).await
        .map_err(|_| AuthError::NotFound)?;

    // 2. 비밀번호 검증
    cred.verify_password(&req.password)
        .map(|_| GenerateTokens(&cred)) // 성공 시 토큰 생성
}
```

### 🛡️ 3.3 잔지바르 권한 가드 (Rust Middleware)

러스트의 `Extractor` 패턴을 사용하면 컨트롤러에서 아주 우아하게 권한을 체크할 수 있습니다.

```rust
// Axum 핸들러 예시
async fn delete_document(
    // 이 부분에서 잔지바르 권한 체크가 조용히 일어납니다!
    Permission(action::Delete, entity::Document): Permission, 
    Path(id): Path<String>,
) -> impl IntoResponse {
    // 여기까지 왔다면 이미 권한 통과 완료
    format!("Document {} deleted", id)
}
```

---

## 4. 삼자 대면 비교 (TS vs Go vs Rust)

| 항목 | TS (NestJS + Effect) | Go (Fiber) | Rust (Axum) |
| :--- | :--- | :--- | :--- |
| **철학** | "구조화된 마법" | **"단순함이 최고"** | **"안전이 곧 성능"** |
| **함수형 지원** | Effect 라이브러리 의존 | 제네릭 기반의 부분 지원 | **언어 설계 자체가 함수형** |
| **에러 처리** | Error Channel (E) | (Value, error) | `Result<T, E>` (Monad) |
| **메모리** | GC (가비지 컬렉션) | GC (빠른 성능) | **GC 없음 (Ownership)** |
| **생산성** | 초기엔 높음 | **매우 높음** | 학습 곡선 높지만 결함 낮음 |

---

## 5. 결론: 무엇을 추천하나요?

1. **서비스가 빠르게 성장하고 팀원이 늘어날 때**: **Go**를 강력 추천합니다. 누구나 하루면 적응하고, 코드가 읽기 편합니다.
2. **단 한 점의 오차도 허용하지 않는 코어 엔진(AuthN/Z 등)을 만들 때**: **Rust**를 추천합니다. 처음엔 고통스럽지만, 컴파일러가 통과시켜준 코드는 새벽에 전화 올 일이 거의 없습니다.
3. **지금처럼 풍부한 생태계와 생산성이 중요할 때**: 현재의 **TypeScript** 구조를 유지하는 것이 가장 현명한 선택일 수 있습니다.
