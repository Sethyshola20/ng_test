from django.db import models
from django.utils import timezone
from typing import Optional


class URLManager(models.Manager):
    def get_by_short_code(self, short_code: str) -> Optional["URL"]:
        try:
            return self.get(short_code=short_code)
        except self.model.DoesNotExist:
            return None

    def get_by_long_url(self, long_url: str) -> Optional["URL"]:
        return self.filter(long_url=long_url).first()


class URL(models.Model):
    long_url = models.URLField(max_length=2048, db_index=True)
    short_code = models.CharField(max_length=10, unique=True, db_index=True)
    created_at = models.DateTimeField(default=timezone.now)

    objects = URLManager()

    class Meta:
        ordering = ['-created_at']
        verbose_name = "URL"
        verbose_name_plural = "URLs"

    def __str__(self) -> str:
        return f"{self.short_code} -> {self.long_url[:50]}"

    def __repr__(self) -> str:
        return f"<URL(id={self.id}, short_code='{self.short_code}')>"
