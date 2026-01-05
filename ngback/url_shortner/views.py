from django.shortcuts import redirect, get_object_or_404
from django.http import HttpRequest, HttpResponseRedirect
from django.views.decorators.http import require_GET

from .models import URL


@require_GET
def redirect_url(request: HttpRequest, short_code: str) -> HttpResponseRedirect:
    url_obj = get_object_or_404(URL, short_code=short_code)
    return redirect(url_obj.long_url)
