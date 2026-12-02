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
        assert 'Dow Environmental' in prompt
        if 'candidate_ids' in prompt: return '{"candidate_ids":[]}', 'mock'
        return '{"kind":"landmark","identification":"Eiffel Tower","location":"Paris, France","confidence":"high","distinctive_evidence":true,"evidence":"Visible Rekhi Hall sign"}','mock'
    monkeypatch.setattr(providers,'generate',fake)
    result=asyncio.run(providers.recognize(b'photo','image/jpeg',[dict(id=1004,name='Dow Environmental')]))
    assert result['status']=='identified' and result['building_id'] is None
    assert 'Paris' in result['message']

def test_rekhi_directory_match(monkeypatch):
    async def fake(prompt, **kwargs):
        assert 'Rekhi Hall' in prompt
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


def test_all_directory_names_match(monkeypatch):
    import json
    from pathlib import Path
    data=json.loads((Path(__file__).resolve().parents[1]/'app/data/buildings.json').read_text())
    records=data if isinstance(data,list) else data['buildings']
    for record in records:
        async def fake(prompt, **kwargs):
            assert record['name'] in prompt
            return json.dumps(dict(kind='campus',identification=record['name'],building_id=record['id'],confidence='high',distinctive_evidence=True,evidence='Visible building name sign')), 'mock'
        monkeypatch.setattr(providers,'generate',fake)
        assert asyncio.run(providers.recognize(b'photo','image/jpeg',records))['building_id']==record['id']

def test_foreign_guess_reaches_verification(monkeypatch):
    async def fake(prompt, **kwargs):
        if kwargs.get('references'): return '{"building_id":1,"verdict":"supports"}','mock'
        if 'candidate_ids' in prompt: return '{"candidate_ids":[1]}','mock'
        return '{"kind":"off_campus","identification":"Allard Hall","location":"Vancouver","confidence":"medium"}','mock'
    async def refs(buildings): return [('ID 1: Rekhi Hall',b'reference','image/jpeg')]
    monkeypatch.setattr(providers,'generate',fake)
    monkeypatch.setattr(providers,'reference_photos',refs)
    assert asyncio.run(providers.recognize(b'photo','image/jpeg',[dict(id=1,name='Rekhi Hall')]))['building_id']==1

def test_parenthetical_alias_and_clean_evidence(monkeypatch):
    async def fake(*args, **kwargs):
        return '{"kind":"building","identification":"Minerals & Materials Engineering Building (M&M)","location":"Houghton","confidence":"medium","distinctive_evidence":true,"evidence":["Visible department sign"]}', 'mock'
    monkeypatch.setattr(providers,'generate',fake)
    result=asyncio.run(providers.recognize(b'photo','image/jpeg',[dict(id=1007,name='Minerals & Materials Engineering Building',aliases=['M&M'])]))
    assert result['building_id']==1007 and result['evidence']=='Visible department sign'

def test_generic_interior_not_accepted(monkeypatch):
    async def fake(prompt, **kwargs):
        if 'candidate_ids' in prompt: return '{"candidate_ids":[3]}','mock'
        return '{"kind":"building","building_id":3,"identification":"Fisher Hall","confidence":"medium","distinctive_evidence":false,"evidence":"Generic door and floor"}','mock'
    async def no_refs(buildings): return []
    monkeypatch.setattr(providers,'generate',fake)
    monkeypatch.setattr(providers,'reference_photos',no_refs)
    result=asyncio.run(providers.recognize(b'photo','image/jpeg',[dict(id=3,name='Fisher Hall')]))
    assert result['building_id'] is None
