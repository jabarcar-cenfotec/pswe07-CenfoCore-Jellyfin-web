"""Seed an isolated Jellyfin server (port 8097) for the CenfoCore J6 scenarios."""
import json
import time
import urllib.error
import urllib.request

SERVER = 'http://localhost:8097'
PW = 'Cenfo-e2e-2026'
USERS = ['propietario', 'editor', 'lector', 'sinacceso']
AUTH = 'MediaBrowser Client="cenfocore-e2e", Device="e2e", DeviceId="cenfocore-e2e", Version="1.0"'


def call(method, path, body=None, token=None, ok404=False):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(SERVER + path, data=data, method=method)
    req.add_header('Content-Type', 'application/json')
    req.add_header('Authorization', AUTH + (f', Token="{token}"' if token else ''))
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            raw = res.read()
            return json.loads(raw) if raw else None
    except urllib.error.HTTPError as err:
        raise SystemExit(f'{method} {path} -> {err.code} {err.read()[:300]!r}')


def login(name):
    return call('POST', '/Users/AuthenticateByName', {'Username': name, 'Pw': PW})


for _ in range(90):
    try:
        info = call('GET', '/System/Info/Public')
        break
    except Exception:
        time.sleep(2)
print('server', info.get('Version'), 'wizard done:', info.get('StartupWizardCompleted'))

if not info.get('StartupWizardCompleted'):
    call('POST', '/Startup/Configuration', {'UICulture': 'es', 'MetadataCountryCode': 'CR', 'PreferredMetadataLanguage': 'es'})
    call('GET', '/Startup/User')
    call('POST', '/Startup/User', {'Name': 'admin', 'Password': PW})
    call('POST', '/Startup/RemoteAccess', {'EnableRemoteAccess': True, 'EnableAutomaticPortMapping': False})
    call('POST', '/Startup/Complete')

admin = login('admin')['AccessToken']
existing = {u['Name']: u['Id'] for u in call('GET', '/Users', token=admin)}

if not any(f['Name'] == 'Musica' for f in call('GET', '/Library/VirtualFolders', token=admin)):
    call('POST', '/Library/VirtualFolders?name=Musica&collectionType=music&refreshLibrary=true',
         {'LibraryOptions': {'PathInfos': [{'Path': '/media/music'}]}}, token=admin)

ids = {}
for name in USERS:
    ids[name] = existing.get(name) or call('POST', '/Users/New', {'Name': name, 'Password': PW}, token=admin)['Id']

owner = login('propietario')
otoken, oid = owner['AccessToken'], owner['User']['Id']

songs = []
for _ in range(60):
    res = call('GET', f'/Items?userId={oid}&recursive=true&includeItemTypes=Audio', token=otoken)
    songs = [i['Id'] for i in res['Items']]
    if songs:
        break
    time.sleep(2)
print('songs', len(songs))

playlists = {p['Name']: p['Id'] for p in call(
    'GET', f'/Items?userId={oid}&recursive=true&includeItemTypes=Playlist', token=otoken)['Items']}
for name, public in [('Compartida', False), ('Publica', True)]:
    if name not in playlists:
        playlists[name] = call('POST', '/Playlists', {
            'Name': name, 'Ids': songs, 'UserId': oid, 'MediaType': 'Audio', 'IsPublic': public
        }, token=otoken)['Id']

print(json.dumps({'users': ids, 'playlists': playlists}, indent=1))
