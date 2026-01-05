import secrets
import string
from typing import Optional, Tuple

from django.db import transaction

from .models import URL


BASE62_CHARS = string.ascii_letters + string.digits


def generate_short_code(length: int = 6) -> str:
    return ''.join(secrets.choice(BASE62_CHARS) for _ in range(length))


def get_unique_short_code() -> str:
    max_attempts = 10
    for _ in range(max_attempts):
        code = generate_short_code()
        if not URL.objects.filter(short_code=code).exists():
            return code
    return generate_short_code(length=8)


@transaction.atomic
def shorten_url(long_url: str) -> Tuple[URL, bool]:
    existing = URL.objects.get_by_long_url(long_url)
    if existing:
        return existing, False

    short_code = get_unique_short_code()
    url = URL.objects.create(
        long_url=long_url,
        short_code=short_code
    )
    return url, True


def get_url_by_code(short_code: str) -> Optional[URL]:
    return URL.objects.get_by_short_code(short_code)
