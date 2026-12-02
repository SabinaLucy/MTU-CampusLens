import asyncio
from app.agents import campus_chat, providers

def test_location_and_coffee_reach_model(monkeypatch):
    async def fake(prompt, **kwargs):
        assert '"location": "EERC"' in prompt
        assert 'coffee nearby' in prompt
        return '☕ Try a café.', 'mock'
    monkeypatch.setattr(campus_chat,'generate',fake)
    result=asyncio.run(campus_chat.answer_campus('coffee nearby',[{'role':'user','text':"I'm at EERC"}],None,None,'image/jpeg','',[{'id':1,'name':'EERC','abbreviation':'EERC','aliases':[]}],{}))
    assert result['answer']=='☕ Try a café.'

def test_open_recognition(monkeypatch):
    async def fake(*args,**kwargs):
        return '{"kind":"other","identification":"A cup","confidence":"high","building_id":null}', 'mock'
    monkeypatch.setattr(providers,'generate',fake)
    result=asyncio.run(providers.recognize(b'photo','image/jpeg',[]))
    assert result['status']=='identified'
    assert result['building_id'] is None


def test_independent_landmark(monkeypatch):
    async def fake(prompt, **kwargs):
        assert 'Dow Environmental' not in prompt
        return '{"kind":"landmark","identification":"Eiffel Tower","location":"Paris, France","confidence":"high"}','mock'
    monkeypatch.setattr(providers,'generate',fake)
    result=asyncio.run(providers.recognize(b'photo','image/jpeg',[dict(id=1004,name='Dow Environmental')]))
    assert result['status']=='identified' and result['building_id'] is None
    assert 'Paris' in result['message']

def test_rekhi_directory_match(monkeypatch):
    async def fake(prompt, **kwargs):
        assert 'Rekhi Hall' not in prompt
        return '{"kind":"building","identification":"Rekhi Hall","location":"Houghton","confidence":"high"}','mock'
    monkeypatch.setattr(providers,'generate',fake)
    result=asyncio.run(providers.recognize(b'photo','image/jpeg',[dict(id=1,name='Kanwal and Ann Rekhi Hall',aliases=['Rekhi Hall'])]))
    assert result['building_id']==1 and not result['reference_verified']

def test_no_reference_no_forced_match(monkeypatch):
    async def fake(prompt, **kwargs):
        if 'candidate_ids' in prompt: return '{"candidate_ids":[1004]}','mock'
        return '{"kind":"building","identification":"Unknown building","confidence":"low"}','mock'
    async def no_refs(buildings): return []
    monkeypatch.setattr(providers,'generate',fake)
    monkeypatch.setattr(providers,'reference_photos',no_refs)
    result=asyncio.run(providers.recognize(b'photo','image/jpeg',[dict(id=1004,name='Dow Environmental')]))
    assert result['building_id'] is None
