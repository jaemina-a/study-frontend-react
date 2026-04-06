import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addMessage, fetchMessages } from '../api/fetchFunctions';
import type { Message } from '../types';

const QUERY_KEY = ['messages'] as const;
const STALE_TIME = 40 * 1000; // 40초

function MessageList() {
  const queryClient = useQueryClient();
  const [input, setInput] = useState('');
  const [statusLog, setStatusLog] = useState<string[]>([]);

  function addLog(msg: string) {
    const time = new Date().toLocaleTimeString();
    setStatusLog((prev) => [`[${time}] ${msg}`, ...prev].slice(0, 5));
  }

  // useQuery: 캐시를 구독하여 목록을 표시 — enabled: false 이므로 자동 fetch 없음
  // 캐시에 데이터가 생기면 자동으로 반영됨
  const { data: messages = [], isFetching } = useQuery<Message[], Error>({
    queryKey: QUERY_KEY,
    queryFn: fetchMessages,
    staleTime: STALE_TIME,
    enabled: false,
  });

  // 버튼 핸들러: React Query 캐시를 활용하여 메시지 불러오기
  // queryClient.fetchQuery 는 staleTime 이내면 queryFn을 실행하지 않고 캐시 반환
  async function handleFetchMessages() {
    const state = queryClient.getQueryState(QUERY_KEY);
    const isFresh =
      state?.status === 'success' &&
      Date.now() - state.dataUpdatedAt < STALE_TIME;

    if (isFresh) {
      addLog('캐시 HIT — staleTime(40초) 이내, 네트워크 요청 없이 캐시 즉시 반환');
    } else if (state?.status === 'success') {
      addLog('캐시 STALE — invalidation 후 첫 요청, API 재호출 시작');
    } else {
      addLog('캐시 없음 — 최초 요청, API 호출 시작');
    }

    // staleTime 이내면 queryFn이 실행되지 않음 → 캐시에서 즉시 반환
    // stale 상태면 queryFn이 실행되어 API를 호출함
    await queryClient.fetchQuery<Message[]>({
      queryKey: QUERY_KEY,
      queryFn: () => {
        addLog('  └─ queryFn 실행됨 → 실제 API 호출 발생');
        return fetchMessages();
      },
      staleTime: STALE_TIME,
    });

    if (isFresh) {
      addLog('  └─ 캐시에서 즉시 반환 완료 (API 미호출)');
    } else {
      addLog('  └─ API 응답 수신, 캐시 갱신 완료 → 이후 40초간 캐시 사용');
    }
  }

  // useMutation: 새 메시지 추가 → 성공 시 캐시를 stale 처리
  // invalidateQueries: 캐시를 stale 상태로 표시 (즉시 삭제하지 않음)
  // → 다음 불러오기 요청 시 stale 상태를 감지하여 API를 재호출함
  const { mutate, isPending: isMutating } = useMutation({
    mutationFn: addMessage,
    onSuccess: () => {
      addLog('Mutation 성공 → invalidateQueries 호출');
      addLog('  └─ 캐시 stale 처리 완료 — 다음 불러오기에서 API 재호출 예정');
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      setInput('');
    },
    onError: (e: Error) => {
      addLog(`Mutation 오류: ${e.message}`);
    },
  });

  return (
    <section>
      <h1>TanStack Query — 캐싱 & Mutation</h1>
      <p>
        <strong>staleTime: 40초</strong> &nbsp;|&nbsp;
        <strong>학습 흐름:</strong> 불러오기(캐시 HIT) → 메시지 추가(Mutation) → 캐시 stale →
        불러오기(API 재호출) → fresh
      </p>

      <div style={{ display: 'flex', gap: '8px', margin: '12px 0' }}>
        <button
          type="button"
          onClick={() => void handleFetchMessages()}
          disabled={isFetching}
        >
          {isFetching ? '불러오는 중...' : '메시지 불러오기 (캐시 활용)'}
        </button>
      </div>

      {messages.length > 0 && (
        <ul>
          {messages.map((m) => (
            <li key={m.id}>{m.content}</li>
          ))}
        </ul>
      )}

      <div style={{ display: 'flex', gap: '8px', margin: '16px 0' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && input.trim()) mutate(input.trim());
          }}
          placeholder="새 메시지 입력"
        />
        <button
          type="button"
          disabled={isMutating || !input.trim()}
          onClick={() => mutate(input.trim())}
        >
          {isMutating ? '추가 중...' : '메시지 추가 (Mutation)'}
        </button>
      </div>

      {statusLog.length > 0 && (
        <div style={{ marginTop: '16px', fontFamily: 'monospace', fontSize: '14px' }}>
          <strong>이벤트 로그</strong>
          {statusLog.map((entry, i) => (
            <p key={i} style={{ margin: '4px 0' }}>
              {entry}
            </p>
          ))}
        </div>
      )}
    </section>
  );
}

export default MessageList;