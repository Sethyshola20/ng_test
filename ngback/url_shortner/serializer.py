from rest_framework import serializers
from typing import Any

from .models import URL


class URLSerializer(serializers.ModelSerializer):
    class Meta:
        model = URL
        fields = ['id', 'long_url', 'short_code', 'created_at']
        read_only_fields = ['id', 'short_code', 'created_at']


class URLCreateSerializer(serializers.Serializer):
    long_url = serializers.URLField(
        max_length=2048,
        help_text="L'URL originale à raccourcir"
    )

    def validate_long_url(self, value: str) -> str:
        if not value.startswith(('http://', 'https://')):
            raise serializers.ValidationError(
                "L'URL doit commencer par http:// ou https://"
            )
        return value
