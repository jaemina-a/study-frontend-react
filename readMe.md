## 1. 리액트 tanstackQuery학습 내용

### tanstackQuery는 무엇인가?
리액트를 하다보면, 서버의 상태(그냥 데이터)를 불러와야하는 경우가 많다. 단순히 데이터를 불러온다는 것은 쉽다. 그냥 useState를 도배하고 useEffect로 렌더링을 시켜버리면 끝이다. 이렇게하면 늘 데이터베이스의 값을 최신화하여 불러올 수 있다. 이 직관적이고도 단순한 방법의 문제는 현실적인 비용의 문제에서 발생한다. 

예를들어 보자. 넷플릭스 페이지에서 영화의 정보에 대한 데이터를 서로 다른 컴포넌트, 서로다른 페이지에서 계속해서 API를 호출한다고 가정해보자. 전체 영화 페이지에서 뜨는 해리포터의 정보, 해리포터를 클릭했을 때 나오는 해리포터의 정보, 해리포터 필터가 들어갔을때 뜨는 해리포터 영화의 정보.. 사실상 똑같은 값이고, 이 정보는 진짜 웬만해선 바뀌지 않을 것 같은데, 프론트엔드는 계속해서 백엔드에게 정보를 네트워크를 통해 요구하고 있다. 프론트는 최신화 정보라는 빌미로, 백엔드에게 무리한 요청을 하고 있는 것은 아닐까?

백엔드 입장도 들어보자. 아니 똑같은 값을 왜 계속 달라고 하는거지? 10ms전에도 줬고 1분전에도 줬는데? 답답하다. 그냥 그런것은 쫌 알아서 했으면 좋겠다.

이런 상황에서 등장한 것이 React Query이다. 내 생각엔 리액트 쿼리의 핵심 기능은 캐싱이다. 캐싱을 통해 공통 저장소를 만들고, 공통 저장소를 여러 컴포넌트, 여러 페이지가 공유함으로써 서로 믿고 값을 사용할 수 있다. 이게 전부다.

그 이후 있는 mutation, invalidation.. 등등은 '캐싱'이라는 특성에 따라서 발생한 캐시 라이프사이클과 함께 작동하는 기능들이며, 그러한 기술이 리액트 쿼리를 대표하진 않는다고 본다. 결국 리액트 쿼리의 근본은 캐시이고, 그 캐시의 값을 어떻게 조회할 것인가? -> queryKey. 즉, 결론은 캐싱을 문제없이 활용하기 위해 키값을 잘 관리하자.

### queryKey에 대한 생각
그럼 queryKey는 어떻게 관리하는 것이 좋을까? 직관적으로, 페이지 이름 + 변수명으로 정하는 것은, 공용 캐시 저장소라는 리액트 쿼리의 철학에 어긋난다고 본다. 서로 다른 페이지에서 공용으로 사용하는 저장소에서 의미가 있는것인데, 이것을 또 다시 페이지로 제한해버리면 리액트 쿼리의 설계 철학에 반하는 행동이라고 본다. 

그래서 내생각엔, 결국 기능별 도메인이라고 생각한다. 기능별 도메인으로 키값을 정의하고 그 도메인에 포함된 페이지가 그 키값을 사용하도록 말이다. 예를 들어, ['club'] 이런식으로 동아리에 대한 키값을 정의하고, clubDetailPage, clubListPage이런데서 사용하도록. queryKey자체는 배열로 정의할 수 있고, 배열로 정의할 수 있다는 것 자체가 애초에 리액트 쿼리의 창시자가 이런식으로 활용하라고 만들어 놓은게 아닐까.

### read/write를 왜 분리했을까?
리액트 쿼리를 공부하다가 느낀게, mutation과 query를 왜 분리했을까?라는 질문이 반사적으로 들었다. 그냥 query에서, 수정까지 해버리면 안되나? 값을 POST요청으로 수정할때, 그냥 query에서 직접 stale상태로 값을 바꾸고, 다시 값을 요청할때 GET 통신을 통해 값을 캐시 값을 최신화하면 되는거 아닌가? 

결국 내가 내린 답은, 사실 이런식으로 따지고 들면 안될 것이 뭐가 있을까? 리액트가 클래스형 컴포넌트에서 함수형 컴포넌트로 구조적인 변화를 만들어 낸 것은, 결국 발생한 수많은 문제와 어려움이었다. 여기서 어려움은 어떤 방법으로든 해결할 수는 있겠으나, 유지보수적 차원, 관리의 어려움 등등.. 인간이기에 필요로하는 '편리함'의 가치는 무시할 수 없었을 것이다. 

리액트 쿼리도, mutation과 query를 분리함으로써 직관적이고 편리한 구조적 안정감을 완성했다고 본다. mutation을 따로 두고, mutation요청시, 이 쿼리키의 값이 바뀔 것입니다. 라는 것을 알려, invalidateQuereis를 통해 fresh->stale로 상태만 바꾸고, query에서 값 조회시 업데이트하는 방식으로. mutation은 write, query는 read의 각각의 책임이 있는 것이다.

---

## 2. 실습 코드 구조 — 학습 흐름 시각화

### 전체 구조

```
study-tanstackQuery2/
├── study-tanstackQuery-backend/   ← Express API 서버 (port 5001)
│   └── src/routes/messages.ts     GET / POST /api/messages
└── study-tanstackQuery-frontend/  ← React + TanStack Query (Vite dev: port 5173)
    └── src/components/MessageList.tsx   ← 모든 실습이 여기에 집중
```

Vite의 프록시 설정으로 프론트의 `/api/*` 요청이 백엔드 `localhost:5001`로 투명하게 전달된다.

---

### 버튼별 실습 흐름

#### [메시지 불러오기] 버튼 — `queryClient.fetchQuery`

```
버튼 클릭
    │
    ▼
getQueryState(['messages']) 조회
    │
    ├─ 캐시 없음 (pending)
    │       │
    │       ▼
    │   queryFn 실행 → GET /api/messages → 캐시 저장 → fresh
    │
    ├─ 캐시 있음 + fresh (staleTime 40초 이내)
    │       │
    │       ▼
    │   queryFn 실행 안 함 → 캐시에서 즉시 반환  ✅ API 요청 없음
    │
    └─ 캐시 있음 + stale (invalidation 이후)
            │
            ▼
        queryFn 실행 → GET /api/messages → 캐시 갱신 → fresh
```

#### [메시지 추가] 버튼 — `useMutation`

```
버튼 클릭 (input 입력값)
    │
    ▼
mutationFn 실행 → POST /api/messages → 201 Created
    │
    ▼
onSuccess 콜백
    │
    ▼
invalidateQueries({ queryKey: ['messages'] })
    │
    ▼
캐시 상태: fresh → stale  (캐시 데이터는 그대로 유지, 표시도 유지됨)
    │
    ▼
useQuery 구독자 감지 → 백그라운드에서 자동 GET /api/messages
    │
    ▼
캐시 갱신 → 새 메시지 포함된 목록으로 화면 업데이트 → fresh
```

---

### 전체 학습 시나리오 순서

```
① [불러오기] 클릭
   └─ 로그: "캐시 없음 → API 호출" + "queryFn 실행됨"
   └─ 결과: 메시지 목록 표시, 캐시 → fresh

② [불러오기] 재클릭 (40초 이내)
   └─ 로그: "캐시 HIT — 캐시에서 즉시 반환"
   └─ 결과: API 요청 없이 동일 목록 표시  ← 캐싱 효과 확인

③ [메시지 추가] — 새 내용 입력 후 클릭
   └─ 로그: "Mutation 성공 → invalidateQueries"
   └─ 결과: 캐시 stale 처리 + 백그라운드 재요청 → 새 메시지 자동 반영

④ [불러오기] 재클릭 (Mutation 직후)
   └─ 로그: "캐시 STALE → API 재호출" + "queryFn 실행됨"
   └─ 결과: 최신 목록 재수신, 캐시 → fresh

⑤ [불러오기] 재클릭 (40초 이내)
   └─ 로그: "캐시 HIT" (순환 시작)
```

---

### useQuery vs queryClient.fetchQuery

이 예제에서는 `useQuery`에 `enabled: false`를 설정하고, 실제 요청은 `queryClient.fetchQuery`로 수동 호출한다. 이 구조를 택한 이유는 캐시 HIT/MISS 판단 시점을 **버튼 클릭**에 명시적으로 묶기 위해서다.

```
useQuery (enabled: false)
    └─ 역할: 캐시 구독자 — 캐시에 데이터가 생기면 자동으로 messages 상태에 반영
    └─ 직접 fetch 하지 않음

queryClient.fetchQuery (버튼 클릭 시)
    └─ 역할: 캐시 확인 후 필요할 때만 queryFn 실행
    └─ staleTime 이내 → queryFn 스킵 (캐시 반환)
    └─ stale 또는 없음 → queryFn 실행 → API 호출 → 캐시 갱신
    └─ 캐시가 갱신되면 위의 useQuery 구독자가 자동으로 새 데이터를 받아 화면 업데이트
```