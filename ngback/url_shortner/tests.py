from django.test import TestCase
from rest_framework.test import APITestCase
from rest_framework import status

from .models import URL
from .services import generate_short_code, shorten_url


class URLModelTest(TestCase):
    def test_url_creation(self):
        url = URL.objects.create(
            long_url="https://example.com/test",
            short_code="abc123"
        )
        self.assertIsNotNone(url.created_at)

    def test_short_code_uniqueness(self):
        URL.objects.create(long_url="https://example.com/1", short_code="unique1")
        with self.assertRaises(Exception):
            URL.objects.create(long_url="https://example.com/2", short_code="unique1")

    def test_get_by_short_code(self):
        url = URL.objects.create(long_url="https://example.com", short_code="test123")
        found = URL.objects.get_by_short_code("test123")
        self.assertEqual(found, url)

    def test_get_by_short_code_not_found(self):
        result = URL.objects.get_by_short_code("nonexistent")
        self.assertIsNone(result)


class URLServiceTest(TestCase):
    def test_generate_short_code_length(self):
        code = generate_short_code()
        self.assertEqual(len(code), 6)

    def test_generate_short_code_custom_length(self):
        code = generate_short_code(length=10)
        self.assertEqual(len(code), 10)

    def test_shorten_url_creates_new(self):
        url, created = shorten_url("https://example.com/new")
        self.assertTrue(created)
        self.assertIsNotNone(url.short_code)

    def test_shorten_url_returns_existing(self):
        first_url, first_created = shorten_url("https://example.com/duplicate")
        second_url, second_created = shorten_url("https://example.com/duplicate")
        self.assertTrue(first_created)
        self.assertFalse(second_created)
        self.assertEqual(first_url.id, second_url.id)


class URLViewSetTest(APITestCase):
    def test_create_short_url(self):
        response = self.client.post(
            '/api/urls/',
            {'long_url': 'https://example.com/api-test'},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('short_code', response.data)

    def test_create_duplicate_returns_existing(self):
        url = "https://example.com/duplicate-api"
        first = self.client.post('/api/urls/', {'long_url': url}, format='json')
        second = self.client.post('/api/urls/', {'long_url': url}, format='json')

        self.assertEqual(first.status_code, status.HTTP_201_CREATED)
        self.assertEqual(second.status_code, status.HTTP_200_OK)
        self.assertEqual(first.data['short_code'], second.data['short_code'])

    def test_invalid_url_returns_400(self):
        response = self.client.post(
            '/api/urls/',
            {'long_url': 'not-a-valid-url'},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_get_by_code(self):
        url, _ = shorten_url("https://example.com/get-test")
        response = self.client.get(f'/api/urls/code/{url.short_code}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['long_url'], "https://example.com/get-test")

    def test_get_by_code_not_found(self):
        response = self.client.get('/api/urls/code/notfound/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class RedirectViewTest(TestCase):
    def test_redirect_works(self):
        url, _ = shorten_url("https://example.com/redirect")
        response = self.client.get(f'/r/{url.short_code}/')
        self.assertEqual(response.status_code, 302)
        self.assertEqual(response.url, "https://example.com/redirect")

    def test_invalid_code_returns_404(self):
        response = self.client.get('/r/invalidcode/')
        self.assertEqual(response.status_code, 404)
