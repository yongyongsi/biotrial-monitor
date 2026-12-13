"use client";

import { useEffect, useState } from "react";

/**
 * 시각 표시는 브라우저에서 계산한다.
 *
 * GitHub Pages 의 데이터 파일은 수집할 때 한 번 만들어진다.
 * 그때 '방금 전' 이라고 적어 두면 12시간 뒤에 열어도 '방금 전' 으로 보인다.
 * 그래서 서버는 시각(ISO)만 주고, '몇 시간 전' 은 지금 이 화면에서 센다.
 */

/** '2026-12-12' 같은 날짜만 있는 값은 한국 자정으로 본다 (전자공시 접수일). */
function parse(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const s = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T00:00:00+09:00` : iso;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function relativeKo(iso: string | null | undefined, now: Date, fallback = ""): string {
  const d = parse(iso);
  if (!d) return fallback;
  const secs = (now.getTime() - d.getTime()) / 1000;
  if (secs < 0) return "곧";
  if (secs < 60) return "방금 전";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}분 전`;
  const hours = Math.floor(secs / 3600);
  if (hours < 24) return `약 ${hours}시간 전`;
  const days = Math.floor(secs / 86400);
  if (days < 7) return `${days}일 전`;
  // 그보다 오래된 것은 서버가 만든 날짜 문구가 더 알아보기 쉽다
  return fallback || `${days}일 전`;
}

/** 한국 날짜 '2026년 12월 13일'. 보는 사람의 기기 시간대와 상관없이 한국 기준. */
export function todayKo(now: Date): string {
  const p = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul", year: "numeric", month: "numeric", day: "numeric",
  }).formatToParts(now);
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${get("year")}년 ${get("month")}월 ${get("day")}일`;
}

/** 1분마다 다시 그리게 하는 현재 시각. 화면을 켜 둔 채로 있어도 '몇 분 전' 이 맞게 간다. */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** 카드 안의 '약 3시간 전'. */
export function RelTime({ iso, fallback }: { iso: string | null | undefined; fallback: string }) {
  const now = useNow();
  return <>{relativeKo(iso, now, fallback)}</>;
}
