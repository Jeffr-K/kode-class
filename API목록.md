# kode-class API 목록

> 인프런 레퍼런스 기반 교육 커머스 플랫폼
> 서비스: svc-auth · svc-user · svc-course · svc-order · svc-cart · svc-point · svc-file · svc-feedback · svc-gateway

---

## svc-auth — 인증/인가

| Method | Path | Description |
|--------|------|-------------|
| POST | `/v1/auth/login` | 이메일 로그인 → Access + Refresh Token 발급 |
| POST | `/v1/auth/logout` | 로그아웃 (Refresh Token 무효화) |
| POST | `/v1/auth/token/refresh` | Access Token 재발급 |
| POST | `/v1/auth/oauth/google` | Google OAuth 로그인/회원가입 |
| POST | `/v1/auth/oauth/kakao` | Kakao OAuth 로그인/회원가입 |
| POST | `/v1/auth/oauth/naver` | Naver OAuth 로그인/회원가입 |
| POST | `/v1/auth/password/reset-request` | 비밀번호 재설정 이메일 발송 |
| POST | `/v1/auth/password/reset` | 비밀번호 재설정 (토큰 검증) |
| PATCH | `/v1/auth/password/change` | 비밀번호 변경 (로그인 상태) |
| POST | `/v1/auth/email/verify-request` | 이메일 인증 코드 발송 |
| POST | `/v1/auth/email/verify` | 이메일 인증 코드 확인 |
| GET | `/v1/auth/me` | 현재 로그인 유저 토큰 검증 |

---

## svc-user — 유저 프로필

| Method | Path | Description |
|--------|------|-------------|
| POST | `/v1/user` | 이메일 회원가입 |
| GET | `/v1/user/:id` | 유저 프로필 조회 (공개) |
| GET | `/v1/user/me` | 내 프로필 조회 |
| PATCH | `/v1/user/me` | 내 프로필 수정 (닉네임, 이미지, 소개) |
| DELETE | `/v1/user/me` | 계정 탈퇴 (Soft Delete) |
| GET | `/v1/user/me/enrollments` | 내 수강 목록 |
| GET | `/v1/user/me/wishlist` | 내 찜 목록 |
| POST | `/v1/user/me/wishlist/:courseId` | 강의 찜 추가 |
| DELETE | `/v1/user/me/wishlist/:courseId` | 강의 찜 제거 |
| GET | `/v1/user/me/history` | 최근 수강 기록 |
| GET | `/v1/user/me/certificates` | 수료증 목록 |
| GET | `/v1/user/me/notifications` | 알림 목록 |
| PATCH | `/v1/user/me/notifications/:id/read` | 알림 읽음 처리 |
| PATCH | `/v1/user/me/notifications/read-all` | 알림 전체 읽음 처리 |
| GET | `/v1/user/me/settings` | 알림/개인정보 설정 조회 |
| PATCH | `/v1/user/me/settings` | 알림/개인정보 설정 변경 |

---

## svc-course — 강의/콘텐츠

### 강의

| Method | Path | Description |
|--------|------|-------------|
| GET | `/v1/courses` | 강의 목록 조회 (필터, 정렬, 페이지네이션) |
| GET | `/v1/courses/search` | 강의 검색 (키워드, 태그, 카테고리, 난이도) |
| GET | `/v1/courses/featured` | 추천/베스트 강의 목록 |
| GET | `/v1/courses/new` | 신규 강의 목록 |
| GET | `/v1/courses/:id` | 강의 상세 (소개, 커리큘럼, 리뷰 요약) |
| GET | `/v1/courses/:id/curriculum` | 강의 커리큘럼 전체 조회 |
| GET | `/v1/courses/:id/reviews` | 강의 리뷰 목록 |
| GET | `/v1/courses/:id/instructors` | 강의 강사 목록 |
| GET | `/v1/courses/categories` | 카테고리 트리 조회 |
| GET | `/v1/courses/tags` | 태그 목록 조회 |

### 강의 수강 (수강생)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/v1/courses/:id/player/:lectureId` | 강의 영상 재생 정보 (URL, 자막) |
| POST | `/v1/courses/:id/progress/:lectureId` | 강의 진도율 저장 |
| GET | `/v1/courses/:id/progress` | 내 강의 전체 진도율 조회 |
| POST | `/v1/courses/:id/complete` | 강의 수료 처리 |
| GET | `/v1/courses/:id/certificate` | 수료증 조회/발급 |
| POST | `/v1/courses/:id/reviews` | 리뷰 작성 (수강 완료 후) |
| PATCH | `/v1/courses/:id/reviews/:reviewId` | 리뷰 수정 |
| DELETE | `/v1/courses/:id/reviews/:reviewId` | 리뷰 삭제 |
| POST | `/v1/courses/:id/questions` | 질문 등록 |
| GET | `/v1/courses/:id/questions` | 질문 목록 조회 |
| GET | `/v1/courses/:id/questions/:questionId` | 질문 상세 조회 |
| POST | `/v1/courses/:id/questions/:questionId/answers` | 질문 답변 등록 |
| POST | `/v1/courses/:id/notes/:lectureId` | 강의 노트 작성 |
| GET | `/v1/courses/:id/notes` | 내 강의 노트 목록 |
| PATCH | `/v1/courses/:id/notes/:noteId` | 강의 노트 수정 |
| DELETE | `/v1/courses/:id/notes/:noteId` | 강의 노트 삭제 |

### 강의 관리 (강사)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/v1/instructor/courses` | 강의 개설 |
| GET | `/v1/instructor/courses` | 내 강의 목록 |
| GET | `/v1/instructor/courses/:id` | 내 강의 상세 |
| PATCH | `/v1/instructor/courses/:id` | 강의 기본 정보 수정 |
| DELETE | `/v1/instructor/courses/:id` | 강의 삭제 (미출시) |
| POST | `/v1/instructor/courses/:id/publish` | 강의 출시 신청 |
| POST | `/v1/instructor/courses/:id/sections` | 섹션(챕터) 추가 |
| PATCH | `/v1/instructor/courses/:id/sections/:sectionId` | 섹션 수정 |
| DELETE | `/v1/instructor/courses/:id/sections/:sectionId` | 섹션 삭제 |
| POST | `/v1/instructor/courses/:id/lectures` | 강의 영상/자료 추가 |
| PATCH | `/v1/instructor/courses/:id/lectures/:lectureId` | 강의 영상/자료 수정 |
| DELETE | `/v1/instructor/courses/:id/lectures/:lectureId` | 강의 영상/자료 삭제 |
| PATCH | `/v1/instructor/courses/:id/price` | 가격/할인 설정 |
| GET | `/v1/instructor/courses/:id/stats` | 강의 통계 (수강생 수, 매출, 리뷰) |
| GET | `/v1/instructor/courses/:id/students` | 수강생 목록 |
| GET | `/v1/instructor/dashboard` | 강사 대시보드 (전체 통계) |
| GET | `/v1/instructor/revenue` | 정산 내역 |

---

## svc-order — 주문/결제

| Method | Path | Description |
|--------|------|-------------|
| POST | `/v1/orders` | 주문 생성 (결제 준비) |
| GET | `/v1/orders` | 내 주문 목록 |
| GET | `/v1/orders/:id` | 주문 상세 조회 |
| POST | `/v1/orders/:id/pay` | 결제 실행 (PG사 연동) |
| POST | `/v1/orders/:id/cancel` | 주문 취소/환불 |
| GET | `/v1/orders/:id/receipt` | 결제 영수증 조회 |
| POST | `/v1/orders/webhook` | PG사 결제 결과 웹훅 수신 |
| GET | `/v1/orders/coupons` | 사용 가능한 쿠폰 목록 |
| POST | `/v1/orders/coupons/validate` | 쿠폰 유효성 검증 |

---

## svc-cart — 장바구니

| Method | Path | Description |
|--------|------|-------------|
| GET | `/v1/cart` | 장바구니 조회 |
| POST | `/v1/cart/items` | 강의 장바구니 추가 |
| DELETE | `/v1/cart/items/:courseId` | 장바구니 항목 제거 |
| DELETE | `/v1/cart/items` | 장바구니 전체 비우기 |
| POST | `/v1/cart/checkout` | 장바구니 → 주문으로 이동 |

---

## svc-point — 포인트/쿠폰

| Method | Path | Description |
|--------|------|-------------|
| GET | `/v1/points/balance` | 포인트 잔액 조회 |
| GET | `/v1/points/history` | 포인트 적립/사용 내역 |
| POST | `/v1/points/use` | 포인트 사용 (결제 시 호출) |
| POST | `/v1/points/earn` | 포인트 적립 (서비스 내부 호출) |
| GET | `/v1/coupons` | 내 쿠폰 목록 |
| POST | `/v1/coupons/register` | 쿠폰 코드 등록 |
| GET | `/v1/coupons/:id` | 쿠폰 상세 조회 |

---

## svc-file — 파일/미디어

| Method | Path | Description |
|--------|------|-------------|
| POST | `/v1/files/presigned-url` | S3 Presigned URL 발급 (클라이언트 직접 업로드) |
| POST | `/v1/files/confirm` | 업로드 완료 확인 및 메타데이터 저장 |
| GET | `/v1/files/:id` | 파일 메타데이터 조회 |
| DELETE | `/v1/files/:id` | 파일 삭제 |
| POST | `/v1/files/videos/transcode` | 영상 트랜스코딩 요청 (강사용) |
| GET | `/v1/files/videos/:id/status` | 트랜스코딩 상태 조회 |
| GET | `/v1/files/images/:id` | 이미지 조회 (썸네일 포함) |
| POST | `/v1/files/images/optimize` | 이미지 최적화 요청 |

---

## svc-feedback — 리뷰/Q&A/신고

| Method | Path | Description |
|--------|------|-------------|
| GET | `/v1/reviews` | 전체 리뷰 목록 (관리자용) |
| PATCH | `/v1/reviews/:id/hide` | 리뷰 숨김 처리 (관리자) |
| POST | `/v1/reviews/:id/helpful` | 리뷰 도움이 됐어요 토글 |
| GET | `/v1/qna` | 전체 Q&A 목록 |
| GET | `/v1/qna/:id` | Q&A 상세 |
| POST | `/v1/qna/:id/like` | Q&A 좋아요 토글 |
| PATCH | `/v1/qna/:id/resolve` | Q&A 해결 처리 |
| POST | `/v1/reports` | 콘텐츠 신고 (리뷰, 질문, 답변) |
| GET | `/v1/reports` | 신고 목록 조회 (관리자) |
| PATCH | `/v1/reports/:id/process` | 신고 처리 (관리자) |

---

## svc-gateway — API Gateway

| Method | Path | Description |
|--------|------|-------------|
| ALL | `/v1/*` | 내부 서비스 라우팅 |
| GET | `/v1/health` | 전체 서비스 Health Check |
| GET | `/v1/metrics` | Prometheus 메트릭 노출 |

---

## 관리자 API (Admin — 각 서비스 내 `/admin` prefix)

| Method | Path | 서비스 | Description |
|--------|------|--------|-------------|
| GET | `/v1/admin/users` | svc-user | 전체 유저 목록 |
| PATCH | `/v1/admin/users/:id/ban` | svc-user | 유저 정지 |
| GET | `/v1/admin/courses` | svc-course | 전체 강의 목록 |
| PATCH | `/v1/admin/courses/:id/approve` | svc-course | 강의 출시 승인 |
| PATCH | `/v1/admin/courses/:id/reject` | svc-course | 강의 출시 반려 |
| GET | `/v1/admin/orders` | svc-order | 전체 주문 목록 |
| POST | `/v1/admin/orders/:id/refund` | svc-order | 강제 환불 처리 |
| POST | `/v1/admin/coupons` | svc-point | 쿠폰 발급 |
| DELETE | `/v1/admin/coupons/:id` | svc-point | 쿠폰 비활성화 |
| GET | `/v1/admin/stats/revenue` | svc-order | 매출 통계 |
| GET | `/v1/admin/stats/users` | svc-user | 유저 통계 |
| GET | `/v1/admin/stats/courses` | svc-course | 강의 통계 |

---

## 서비스 간 내부 호출 (Internal — Gateway 미경유)

| Caller | Callee | Path | Description |
|--------|--------|------|-------------|
| svc-order | svc-user | `POST /internal/enrollments` | 결제 완료 후 수강 등록 |
| svc-order | svc-point | `POST /internal/points/earn` | 결제 완료 후 포인트 적립 |
| svc-order | svc-point | `POST /internal/coupons/use` | 쿠폰 사용 처리 |
| svc-gateway | svc-auth | `POST /internal/token/verify` | JWT 검증 |
| svc-course | svc-file | `POST /internal/files/attach` | 강의 영상 첨부 확정 |
| svc-order | svc-course | `GET /internal/courses/:id/price` | 결제 전 최신 가격 조회 |

---

## API 수 요약

| 서비스 | API 수 |
|--------|--------|
| svc-auth | 13 |
| svc-user | 15 |
| svc-course | 42 |
| svc-order | 9 |
| svc-cart | 5 |
| svc-point | 7 |
| svc-file | 8 |
| svc-feedback | 10 |
| svc-gateway | 3 |
| Admin API | 12 |
| Internal | 6 |
| **합계** | **130** |
