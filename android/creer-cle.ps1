# Crée ta clé d'envoi Play Store, HORS du dépôt. Le mot de passe est demandé par openssl.
$ErrorActionPreference = 'Stop'
$git = Split-Path (Split-Path (Split-Path (git --exec-path)))
$openssl = 'ucrt64\bin', 'mingw64\bin', 'usr\bin' | ForEach-Object { Join-Path $git "$_\openssl.exe" } |
    Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $openssl) { throw 'openssl introuvable dans le dossier de Git.' }

$dir = Join-Path $HOME 'wod-timer-cle'
$p12 = Join-Path $dir 'upload.p12'
if (Test-Path $p12) { throw "Une cle existe deja : $p12. Rien n'a ete modifie." }
New-Item -ItemType Directory -Force $dir | Out-Null
$key = Join-Path $dir 'tmp-key.pem'
$crt = Join-Path $dir 'tmp-cert.pem'
# openssl ecrit sa progression sur stderr : ce n'est pas une erreur.
$ErrorActionPreference = 'Continue'
try {
    & $openssl req -x509 -newkey rsa:4096 -sha256 -days 10000 -nodes -subj '/CN=WOD Timer' -keyout $key -out $crt
    if ($LASTEXITCODE) { throw 'Creation de la cle impossible.' }
    Write-Host "`nChoisis un mot de passe (6 caracteres minimum) et garde-le :"
    & $openssl pkcs12 -export -inkey $key -in $crt -name upload -out $p12
    if ($LASTEXITCODE) { Remove-Item $p12 -ErrorAction SilentlyContinue; throw 'Export impossible.' }
} finally {
    Remove-Item $key, $crt -ErrorAction SilentlyContinue
}
[IO.File]::WriteAllText((Join-Path $dir 'KEYSTORE_BASE64.txt'), [Convert]::ToBase64String([IO.File]::ReadAllBytes($p12)))
Write-Host "`nCle creee dans $dir. Sauvegarde ce dossier et ne le publie jamais."
