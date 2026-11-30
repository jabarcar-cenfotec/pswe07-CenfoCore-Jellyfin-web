"""API checks for the J6 scenarios, run as each test account.

Usage: python -I e2e_check.py <playlist-name> -> JSON with what each user can see and do.
"""
import json
import sys
import urllib.error
import urllib.request

SERVER = 'http://localhost:8097'
PW = 'Cenfo-e2e-2026'
AUTH = 'MediaBrowser Client="cenfocore-e2e", Device="e2e", DeviceId="cenfocore-e2e-{u}", Version="1.0"'
# Ids printed by seed.py; replace them with the ones of your server.
PLAYLISTS = {'Compartida': 'b9ffe15fd48d416d3759a3533e85e889', 'Publica': 'd594b5ca9efd8193724dbf0696c5d320'}


def call(user, token, method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(SERVER + path, data=data, method=method)
    req.add_header('Content-Type', 'application/json')
    req.add_header('Authorization', AUTH.format(u=user) + (f', Token="{token}"' if token else ''))
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            raw = res.read()
            return res.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as err:
        return err.code, None


def login(user):
    _, data = call(user, None, 'POST', '/Users/AuthenticateByName', {'Username': user, 'Pw': PW})
    return data['AccessToken'], data['User']['Id']


name = sys.argv[1] if len(sys.argv) > 1 else 'Compartida'
pid = PLAYLISTS[name]
otoken, _ = login('propietario')
_, playlist = call('propietario', otoken, 'GET', f'/Playlists/{pid}')
_, all_users = call('admin', login('admin')[0], 'GET', '/Users')
names = {u['Id']: u['Name'] for u in all_users}

result = {
    'playlist': name,
    'openAccess': playlist['OpenAccess'],
    'shares': {names.get(s['UserId'], s['UserId']): ('edicion' if s['CanEdit'] else 'lectura') for s in playlist['Shares']},
    'users': {}
}
for user in ['editor', 'lector', 'sinacceso']:
    token, uid = login(user)
    _, listed = call(user, token, 'GET', f'/Items?userId={uid}&recursive=true&includeItemTypes=Playlist')
    get_status, _ = call(user, token, 'GET', f'/Playlists/{pid}/Items?userId={uid}')
    # Editing check that leaves no trace: rename to the same name.
    edit_status, _ = call(user, token, 'POST', f'/Playlists/{pid}', {'Name': name})
    result['users'][user] = {
        'laVeEnSuLista': any(i['Id'] == pid for i in listed['Items']),
        'leerItems': get_status,
        'editar': edit_status
    }
print(json.dumps(result, ensure_ascii=False))
