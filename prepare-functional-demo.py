from pathlib import Path
import re

app = Path('app/src/firebase.ts')
s = app.read_text()
assert "projectId: 'lancamento-952ad'" in s
s = re.sub(r"const firebaseConfig = \{.*?\n\};", "const firebaseConfig = { apiKey: 'demo-key', authDomain: 'localhost', projectId: 'demo-order-flow', appId: '1:123:web:demo' };", s, count=1, flags=re.S)
s = s.replace("import { getAuth, onAuthStateChanged,", "import { connectAuthEmulator, getAuth, onAuthStateChanged,", 1)
s = s.replace("  collection,\n", "  connectFirestoreEmulator,\n  collection,\n", 1)
s = s.replace("export const auth = getAuth(app);", "export const auth = getAuth(app);\nconnectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });", 1)
needle = "\nexport const ROLE_UIDS: Record<string, UserRole> = {"
assert needle in s
s = s.replace(needle, "\nconnectFirestoreEmulator(db, '127.0.0.1', 8080);\n" + needle, 1)
assert "projectId: 'demo-order-flow'" in s and 'lancamento-952ad' not in s
assert "connectAuthEmulator(auth, 'http://127.0.0.1:9099'" in s
assert "connectFirestoreEmulator(db, '127.0.0.1', 8080)" in s
app.write_text(s)
# Preserve the candidate's role mapping and rules in the isolated emulator.
Path('app/demo.rules').write_text(Path('app/approval-firestore.rules').read_text())
Path('app/firebase.json').write_text('{"firestore":{"rules":"demo.rules"},"emulators":{"auth":{"port":9099},"firestore":{"port":8080},"ui":{"enabled":false},"singleProjectMode":true}}')
