# Change le mot de passe de la cle d'envoi, sans changer la cle. Rien n'est remplace en cas d'erreur.
$ErrorActionPreference = 'Stop'
$git = Split-Path (Split-Path (Split-Path (git --exec-path)))
$openssl = 'ucrt64\bin', 'mingw64\bin', 'usr\bin' | ForEach-Object { Join-Path $git "$_\openssl.exe" } |
    Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $openssl) { throw 'openssl introuvable dans le dossier de Git.' }

$dir = Join-Path $HOME 'wod-timer-cle'
$p12 = Join-Path $dir 'upload.p12'
if (-not (Test-Path $p12)) { throw "Aucune cle trouvee : $p12" }
$pem = Join-Path $dir 'tmp.pem'
$new = Join-Path $dir 'tmp-nouveau.p12'
# openssl ecrit sur stderr meme quand tout va bien.
$ErrorActionPreference = 'Continue'
try {
    Write-Host 'Mot de passe ACTUEL :'
    & $openssl pkcs12 -in $p12 -noenc -out $pem
    if ($LASTEXITCODE) { throw "Mot de passe actuel incorrect. Rien n'a ete modifie." }
    Write-Host "`nNOUVEAU mot de passe (6 caracteres minimum), puis confirmation :"
    & $openssl pkcs12 -export -in $pem -name upload -out $new
    if ($LASTEXITCODE) { throw "Les deux saisies different ou sont invalides. Rien n'a ete modifie." }
    Move-Item $new $p12 -Force -ErrorAction Stop
} finally {
    Remove-Item $pem, $new -ErrorAction SilentlyContinue
}
[IO.File]::WriteAllText((Join-Path $dir 'KEYSTORE_BASE64.txt'), [Convert]::ToBase64String([IO.File]::ReadAllBytes($p12)))
Write-Host "`nMot de passe change. Mets a jour les DEUX secrets GitHub et ta sauvegarde."
