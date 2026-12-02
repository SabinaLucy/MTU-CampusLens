"""Stateless adapters for hosted AI. No training, model downloads, or credentials in UI.

HTTP calls are deliberately concentrated here so new providers can be added
without changing FastAPI routes or data storage.
"""
import base64
import asyncio
import json
import os
from typing import Any
import httpx
from urllib.parse import urlparse
from .skill_runtime import load_skill
from ..config import provider_order


class AIProviderError(RuntimeError):
    """Safe caller-facing error (no secrets or raw upstream body)."""


def _json_object(text: str) -> dict[str, Any]:
    text = (text or '').strip()
    if text.startswith('```'):
        text = text.split('\n', 1)[-1].rsplit('```', 1)[0].strip()
    try:
        data = json.loads(text)
        if isinstance(data, dict):
            return data
    except json.JSONDecodeError:
        pass
    raise AIProviderError('Model returned an invalid structured response.')


async def _gemini(prompt: str, image: bytes | None, mime: str, model: str, json_mode: bool, references=()) -> str:
    key = os.getenv('GEMINI_API_KEY', '').strip()
    if not key:
        raise AIProviderError('Gemini key is not configured.')
    parts: list[dict[str, Any]] = [{'text': prompt}]
    if image is not None:
        parts.append({'inline_data': {'mime_type': mime, 'data': base64.b64encode(image).decode('ascii')}})
    for label, data, content_type in references:
        parts.extend([{'text': label}, {'inline_data': {'mime_type': content_type, 'data': base64.b64encode(data).decode('ascii')}}])
    payload: dict[str, Any] = {
        'contents': [{'role': 'user', 'parts': parts}],
        'generationConfig': {'temperature': 0.0 if json_mode else 0.2, 'maxOutputTokens': 2048}
    }
    if json_mode:
        payload['generationConfig']['responseMimeType'] = 'application/json'

    async def request() -> str:
        # Intentionally no retries: a demo should fail promptly and provide a clear diagnostic.
        timeout = httpx.Timeout(connect=7.0, read=22.0, write=12.0, pool=5.0)
        async with httpx.AsyncClient(timeout=timeout) as client:
            response = await client.post(
                f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
                headers={'x-goog-api-key': key}, json=payload)
            if response.is_error:
                # Parse only the upstream error MESSAGE, not the raw response/request or credentials.
                try:
                    error = response.json().get('error', {})
                    reason = str(error.get('message', '')).strip().replace('\n', ' ')
                except (ValueError, AttributeError):
                    reason = ''
                reason = reason.replace(key, '[redacted]')[:350]
                details = f': {reason}' if reason else ''
                raise AIProviderError(f'Gemini {model} failed (HTTP {response.status_code}){details}')
            try:
                result = response.json()
                candidate = result.get('candidates', [{}])[0]
                answer = ''.join(p.get('text', '') for p in candidate.get('content', {}).get('parts', [])).strip()
                if answer:
                    return answer
                reason = candidate.get('finishReason', 'unknown')
                raise AIProviderError(f'Gemini {model} returned no text (finish reason: {reason}).')
            except (KeyError, IndexError, ValueError, TypeError) as exc:
                raise AIProviderError('Gemini response format was unexpected.') from exc

    try:
        # Hard deadline prevents hanging indefinitely during a student demo.
        return await asyncio.wait_for(request(), timeout=27.0)
    except (asyncio.TimeoutError, httpx.TimeoutException) as exc:
        raise AIProviderError(f'Gemini {model} timed out after approximately 27 seconds.') from exc
    except httpx.RequestError as exc:
        raise AIProviderError(f'Gemini {model} connection failed ({type(exc).__name__}).') from exc


async def _openai(prompt: str, image: bytes | None, mime: str, model: str, references=()) -> str:
    key = os.getenv('OPENAI_API_KEY', '').strip()
    if not key:
        raise AIProviderError('OpenAI key is not configured.')
    content: list[dict[str, Any]] = [{'type': 'input_text', 'text': prompt}]
    if image is not None:
        encoded = base64.b64encode(image).decode('ascii')
        content.append({'type': 'input_image', 'image_url': f'data:{mime};base64,{encoded}'})
    for label, data, content_type in references:
        content.extend([{'type':'input_text','text':label},{'type':'input_image','image_url':f'data:{content_type};base64,{base64.b64encode(data).decode("ascii")}'}])
    payload = {'model': model, 'input': [{'role': 'user', 'content': content}], 'max_output_tokens': 800}
    try:
        async with httpx.AsyncClient(timeout=40) as client:
            response = await client.post('https://api.openai.com/v1/responses',
                headers={'Authorization': f'Bearer {key}'}, json=payload)
            response.raise_for_status()
            result = response.json()
            texts = [part.get('text', '') for output in result.get('output', [])
                     for part in output.get('content', []) if part.get('type') == 'output_text']
            answer = '\n'.join(texts).strip()
            if not answer:
                raise AIProviderError('OpenAI returned no answer.')
            return answer
    except httpx.HTTPStatusError as exc:
        raise AIProviderError(f'OpenAI request failed (HTTP {exc.response.status_code}).') from exc
    except httpx.RequestError as exc:
        raise AIProviderError('OpenAI cannot be reached.') from exc
    except (KeyError, ValueError) as exc:
        raise AIProviderError('OpenAI response format was unexpected.') from exc


async def generate(prompt: str, *, image: bytes | None = None, mime: str = 'image/jpeg',
                   task: str = 'chat', json_mode: bool = False, references=()) -> tuple[str, str]:
    configured = provider_order()
    if not configured:
        raise AIProviderError('No AI provider is configured. Set GEMINI_API_KEY in backend/.env.')
    failures = []
    for provider in configured:
        try:
            if provider == 'gemini':
                model = os.getenv('GEMINI_VISION_MODEL' if task == 'vision' else 'GEMINI_CHAT_MODEL',
                                  'gemini-2.5-flash' if task == 'vision' else 'gemini-2.5-flash-lite')
                return await _gemini(prompt, image, mime, model, json_mode, references), provider
            return await _openai(prompt, image, mime,
                                 os.getenv('OPENAI_MODEL', 'gpt-4.1-mini'), references), provider
        except AIProviderError as exc:
            failures.append(str(exc))
    raise AIProviderError(' '.join(failures))


async def recognize(image: bytes, mime: str, buildings: list[dict[str, Any]]) -> dict[str, Any]:
    import re
    def norm(value):
        return ' '.join(re.findall(r'[a-z0-9]+', str(value).lower().replace('&', ' and ')))
    def clean(value):
        if isinstance(value, list):
            return '; '.join(str(item) for item in value if isinstance(item, str))[:500]
        return str(value or '')[:500]
    catalog = '\n'.join(f"ID {b['id']}: {b['name']} ({b.get('abbreviation','')}); aliases: {', '.join(b.get('aliases',[]))}" for b in buildings)
    prompt = load_skill('campuslens-vision').instructions + """
Identify the image anywhere in the world. For MTU buildings use the directory below and return the exact integer building_id directly, or null. For other places return their independent name and location.
Interior and exterior images are equally eligible. Read visible department signs, building names and room identifiers, and consider distinctive architecture. Generic doors, floors, windows, stairs and university logos alone cannot establish a specific building. Never invent readable text or force a match.
Return JSON: building_id (integer or null), identification, location, kind (building, landmark, campus, off_campus, other, uncertain), confidence (low, medium, high), evidence (one brief sentence), distinctive_evidence (boolean, true only for specific visible identifying cues).
Confidence is an uncalibrated estimate. Directory is optional context, not a closed answer list.
""" + catalog
    response, provider = await generate(prompt, image=image, mime=mime, task='vision', json_mode=True)
    decision = _json_object(response)
    name = str(decision.get('identification') or '')[:300]
    location = str(decision.get('location') or '')[:200]
    kind = str(decision.get('kind','uncertain')).lower()
    confidence = str(decision.get('confidence','low')).lower()
    if confidence not in ('low','medium','high'):
        confidence = 'low'
    evidence = clean(decision.get('evidence'))
    label = name + (' — '+location if location else '')
    def result(status, message, chosen=None, verified=False):
        return dict(status=status, identification=chosen['name'] if chosen else name,
                    building_id=chosen['id'] if chosen else None,
                    building={k:chosen.get(k) for k in ('id','name','abbreviation','description','address','campus_map_number','map_url','source')} if chosen else None,
                    confidence=confidence, evidence=evidence, provider=provider,
                    message=message, reference_verified=verified)
    if kind == 'other':
        return result('identified', label+'. No matching MTU campus building was found.')
    variants = {norm(name), norm(re.sub(r'\s*\([^)]*\)\s*$', '', name))}
    variants.discard('')
    exact = [b for b in buildings if variants.intersection({norm(n) for n in [b['name'],b.get('abbreviation',''),*b.get('aliases',[])] if n})]
    id_ = decision.get('building_id')
    direct = next((b for b in buildings if type(id_) is int and b['id']==id_), None)
    conflict = direct is not None and bool(exact) and direct not in exact
    chosen = None if conflict else direct or (exact[0] if len(exact)==1 else None)
    local = kind in ('building','landmark','campus') and (not location or any(x in norm(location) for x in ('houghton','michigan tech','michigan technological university','hancock')))
    if local and chosen and confidence in ('medium','high') and decision.get('distinctive_evidence') is True and evidence:
        return result('recognized','Possible directory match. Confirm before exploring.',chosen)
    if buildings and kind in ('building','landmark','campus','uncertain','off_campus'):
        async def compare():
            shortlist,_ = await generate('Separate campus matching task. Independent identification: '+label+
                '\nSuggest up to three plausible candidate IDs or none based on distinctive visible evidence. Return JSON candidate_ids. Never force a match.\n'+catalog,
                image=image,mime=mime,task='vision',json_mode=True)
            ids = _json_object(shortlist).get('candidate_ids',[])
            candidates = ([chosen] if chosen else []) + [b for b in buildings if isinstance(ids,list) and b['id'] in ids[:3] and b != chosen]
            candidates = candidates[:3]
            refs = await reference_photos(candidates)
            if not refs:
                return None
            check,_ = await generate('Compare first user image with labeled reference photos. Return JSON building_id and verdict (supports, inconclusive, contradicts). Require distinctive shared visual features; generic similarities are insufficient. Otherwise return null.',
                image=image,mime=mime,task='vision',json_mode=True,references=refs)
            v = _json_object(check)
            return next((b for b in candidates if v.get('verdict')=='supports' and b['id']==v.get('building_id') and any(tag.startswith(f"ID {b['id']}:") for tag,_,_ in refs)),None)
        try:
            verified = await asyncio.wait_for(compare(),timeout=35)
            if verified:
                return result('recognized','Reference comparison supports a possible match. Confirm before exploring.',verified,True)
        except (AIProviderError, asyncio.TimeoutError):
            pass
    return result('identified' if name and confidence in ('medium','high') else 'uncertain',
                  (label or 'Image uncertain')+'. No reliable MTU campus match was established.')

async def reference_photos(buildings):
    """Fetch only official, explicitly sourced HTTPS photos; bounded, no redirects."""
    refs=[]
    async with httpx.AsyncClient(timeout=3.0, follow_redirects=False) as client:
        for building in buildings[:3]:
            url=building.get('image_url') or ''
            source=building.get('image_source') or {}
            if url.startswith('/buildings/'):
                from pathlib import Path
                root=Path(__file__).resolve().parents[3]/'frontend'/'public'
                path=(root/url.lstrip('/')).resolve()
                if path.is_relative_to(root.resolve()) and path.is_file() and 0<path.stat().st_size<=1500000:
                    mime={'.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp'}.get(path.suffix.lower())
                    if mime:
                        refs.append((f"ID {building['id']}: {building['name']}",path.read_bytes(),mime))
                        continue
                url=source if isinstance(source,str) else ''
            if not (isinstance(source,str) or isinstance(source,dict) and source.get('url')):
                continue
            parsed=urlparse(url)
            if parsed.scheme!='https' or parsed.hostname not in {'www.mtu.edu','mtu.edu'} or parsed.username or parsed.password or parsed.port not in (None,443):
                continue
            try:
                async with client.stream('GET',url) as response:
                    mime=response.headers.get('content-type','').split(';')[0]
                    if response.status_code!=200 or mime not in ('image/jpeg','image/png','image/webp'):
                        continue
                    data=bytearray()
                    async for chunk in response.aiter_bytes():
                        data.extend(chunk)
                        if len(data)>1500000:
                            break
                    if 0<len(data)<=1500000:
                        refs.append((f"ID {building['id']}: {building['name']}",bytes(data),mime))
            except httpx.HTTPError:
                continue
    return refs
