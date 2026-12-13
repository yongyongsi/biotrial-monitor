"""화면 시각은 한국시간이어야 한다.

GitHub Actions 는 UTC 로 돈다. 2026-12-12 23:57 UTC 는 한국 12월 13일 오전 8시 57분인데
화면에 '12월 12일 오후 11시 57분' 이 나와 '전날 데이터' 처럼 보였다.
"""
from datetime import date, datetime, timezone

from app.core.korean import date_ko, datetime_ko, iso_utc, today_ko


def test_datetime_ko_converts_aware_utc_to_kst():
    dt = datetime(2026, 12, 12, 23, 57, tzinfo=timezone.utc)
    assert datetime_ko(dt) == "2026년 12월 13일 오전 8시 57분"


def test_datetime_ko_treats_naive_as_utc():
    # SQLite 는 시간대 없이 돌려준다. 저장은 UTC 로 한다.
    assert datetime_ko(datetime(2026, 12, 12, 23, 57)) == "2026년 12월 13일 오전 8시 57분"


def test_date_ko_datetime_uses_kst_date():
    assert date_ko(datetime(2026, 12, 12, 20, 0, tzinfo=timezone.utc)) == "2026년 12월 13일"


def test_date_ko_plain_date_unchanged():
    assert date_ko(date(2026, 12, 12)) == "2026년 12월 12일"


def test_today_ko_uses_kst():
    now = datetime(2026, 12, 12, 23, 58, tzinfo=timezone.utc)
    assert today_ko(now) == "2026년 12월 13일"


def test_iso_utc_marks_naive_as_utc():
    # 브라우저는 시간대 없는 ISO 를 '현지 시각' 으로 읽는다. 반드시 +00:00 을 붙인다.
    assert iso_utc(datetime(2026, 12, 12, 23, 57)) == "2026-12-12T23:57:00+00:00"
    assert iso_utc(None) is None
