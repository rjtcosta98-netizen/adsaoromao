# Junta num zip só o que o serviço do botão do telemóvel precisa para correr
# noutro PC sem o repositório: os scripts da sincronização e o playwright-core.
# No outro PC basta o Node.js 24 (ou mais recente) e o Google Chrome: extrai-se o
# zip numa pasta fixa (por exemplo C:\adsr-sync) e faz-se duplo clique em instalar.cmd.
#
# Uso, no PowerShell, na pasta do repositório (depois de npm ci):
#   powershell -ExecutionPolicy Bypass -File scripts\empacotar-servico.ps1
# Resultado: dist-servico\adsr-sync.zip

$ErrorActionPreference = 'Stop'
$Raiz = Split-Path -Parent $PSScriptRoot
$Saida = Join-Path $Raiz 'dist-servico'
$Pasta = Join-Path $Saida 'adsr-sync'
$Zip = Join-Path $Saida 'adsr-sync.zip'

if (-not (Test-Path (Join-Path $Raiz 'node_modules\playwright-core'))) {
  throw "Falta o playwright-core: corre 'npm ci' em $Raiz"
}
if (Test-Path $Saida) { Remove-Item $Saida -Recurse -Force }
New-Item -ItemType Directory (Join-Path $Pasta 'scripts\lib'), (Join-Path $Pasta 'node_modules') | Out-Null

foreach ($f in 'servico-sync.mjs', 'sync-zerozero.mjs', 'instalar-servico.ps1') {
  Copy-Item (Join-Path $Raiz "scripts\$f") (Join-Path $Pasta 'scripts')
}
# Todos os módulos de scripts\lib, para um import novo não ficar de fora; os testes não.
Get-ChildItem (Join-Path $Raiz 'scripts\lib') -Filter *.ts | Where-Object { $_.Name -notlike '*.test.ts' } |
  Copy-Item -Destination (Join-Path $Pasta 'scripts\lib')
Copy-Item (Join-Path $Raiz 'node_modules\playwright-core') (Join-Path $Pasta 'node_modules') -Recurse

# Os .ts e os .mjs são módulos ES, como no package.json do repositório.
Set-Content (Join-Path $Pasta 'package.json') '{ "private": true, "type": "module" }' -Encoding ASCII
# Duplo clique: instala, arranca e mostra o link do botão (aceita -Estado e -Remover).
Set-Content (Join-Path $Pasta 'instalar.cmd') "@powershell -NoProfile -ExecutionPolicy Bypass -File ""%~dp0scripts\instalar-servico.ps1"" %*`r`n@pause" -Encoding ASCII

Compress-Archive -Path $Pasta -DestinationPath $Zip
Remove-Item $Pasta -Recurse -Force
Write-Host "Pacote criado: $Zip ($([math]::Round((Get-Item $Zip).Length / 1MB, 1)) MB)"
