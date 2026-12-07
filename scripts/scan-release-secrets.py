"""Heuristic public-artifact secret scan. Reports paths/rule only, never matching values."""
import pathlib,re,json
root=pathlib.Path(__file__).resolve().parent.parent
patterns={'private-key':r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----','aws-key':r'\bAKIA[0-9A-Z]{16}\b','github-token':r'\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}','stripe-secret':r'\bsk_live_[A-Za-z0-9]{20,}','google-api-key':r'\bAIza[0-9A-Za-z_-]{35}\b'}
findings=[];count=0
for p in (root/'out/production/site').rglob('*'):
 if not p.is_file() or p.suffix not in ['.html','.js','.css','.json','.xml','.txt','.svg']:continue
 count+=1;s=p.read_text()
 for name,pattern in patterns.items():
  if re.search(pattern,s):findings.append({'path':str(p.relative_to(root/'out/production/site')),'rule':name})
r={'scope':'public production artifact; heuristic scan, not proof of absence','textFiles':count,'findings':findings}
(root/'docs/release/evidence/secret-scan.json').write_text(json.dumps(r,indent=2)+'\n');print(json.dumps(r));raise SystemExit(bool(findings))
