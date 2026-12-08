# Instala (ou reinstala) no Windows o serviço que corre a sincronização a
# pedido do telemóvel e de 12 em 12 h (scripts/servico-sync.mjs).
#
# O Agendador de Tarefas arranca-o sempre que inicias sessão, numa janela
# escondida. Tem de ser na tua sessão e não «quer o utilizador tenha sessão
# iniciada ou não»: a recolha da FPF abre o Chrome com janela.
#
# Uso, no PowerShell, na pasta do repositório ou do pacote (scripts\empacotar-servico.ps1):
#   powershell -ExecutionPolicy Bypass -File scripts\instalar-servico.ps1            # instala e arranca
#   powershell -ExecutionPolicy Bypass -File scripts\instalar-servico.ps1 -Estado    # estado e fim do log
#   powershell -ExecutionPolicy Bypass -File scripts\instalar-servico.ps1 -Remover   # desinstala
# No pacote, o instalar.cmd faz o mesmo com duplo clique (instalar.cmd -Estado, instalar.cmd -Remover).
#
# Na primeira vez pede a chave service_role e gera a SYNC_CHAVE no .env.local.
# No fim mostra o link do botão para abrires no telemóvel.

param([switch]$Estado, [switch]$Remover)

$ErrorActionPreference = 'Stop'
$Tarefa = 'ADSR sincronizacao'
$Raiz = Split-Path -Parent $PSScriptRoot
$EnvLocal = Join-Path $Raiz '.env.local'
$Log = Join-Path $Raiz 'logs\servico-sync.log'

# Mata o serviço, o ciclo do PowerShell que o rearranca e o que ele lançou (a sincronização e o Chrome dela).
function Stop-Servico {
  Get-CimInstance Win32_Process -Filter "Name = 'node.exe' OR Name = 'powershell.exe'" |
    Where-Object { $_.CommandLine -like '*servico-sync.mjs*' } |
    ForEach-Object { taskkill.exe /PID $_.ProcessId /T /F | Out-Null }
  if (Get-ScheduledTask -TaskName $Tarefa -ErrorAction SilentlyContinue) { Stop-ScheduledTask -TaskName $Tarefa }
}

function Show-Estado {
  $t = Get-ScheduledTask -TaskName $Tarefa -ErrorAction SilentlyContinue
  if (-not $t) { Write-Host 'Serviço: não instalado.'; return }
  $vivo = @(Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" |
      Where-Object { $_.CommandLine -like '*servico-sync.mjs*' }).Count -gt 0
  Write-Host "Serviço: instalado, $(if ($vivo) { 'a correr' } else { 'PARADO' })."
  if (Test-Path $Log) {
    Write-Host '--- fim de logs\servico-sync.log ---'
    Get-Content $Log -Tail 15 -Encoding UTF8
  }
}

if ($Estado) { Show-Estado; exit 0 }
if ($Remover) {
  Stop-Servico
  Unregister-ScheduledTask -TaskName $Tarefa -Confirm:$false -ErrorAction SilentlyContinue
  Write-Host 'Serviço removido.'
  exit 0
}

# ── 1. O que a sincronização precisa neste PC ──
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Falta o Node.js 24 ou mais recente: https://nodejs.org' }
if ((& node -p 'Boolean(process.features.typescript)') -ne 'true') {
  throw "O Node $(& node -v) não corre os scripts .ts: instala o 24 ou mais recente."
}
if (-not (Test-Path (Join-Path $Raiz 'node_modules\playwright-core'))) {
  throw "Faltam as dependências: corre 'npm ci' em $Raiz"
}
$chrome = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ }
if (-not $chrome) { throw 'Falta o Google Chrome: a recolha da FPF usa o Chrome instalado.' }

# ── 2. .env.local: a chave service_role vai à mão, a chave do botão gera-se aqui ──
$texto = if (Test-Path $EnvLocal) { [IO.File]::ReadAllText($EnvLocal) } else { '' }
# [ \t] e não \s: \s passava para a linha seguinte e dava por boa uma chave vazia.
if ($texto -notmatch '(?m)^[ \t]*SUPABASE_SERVICE_ROLE_KEY[ \t]*=[ \t]*\S') {
  # Pede-a em vez de obrigar a criar o .env.local à mão; não aparece no ecrã.
  $seguro = Read-Host 'Cola a chave service_role do Supabase (Project Settings > API > service_role)' -AsSecureString
  $servico = [Runtime.InteropServices.Marshal]::PtrToStringBSTR(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($seguro)).Trim()
  if (-not $servico) { throw 'Sem a chave service_role o serviço não consegue escrever no Supabase.' }
  $antes = if ($texto -and -not $texto.EndsWith("`n")) { "`r`n" } else { '' }
  $linha = "${antes}SUPABASE_SERVICE_ROLE_KEY=$servico`r`n"
  [IO.File]::AppendAllText($EnvLocal, $linha)
  $texto += $linha
  Write-Host 'Chave service_role guardada no .env.local.'
}
$m = [regex]::Match($texto, '(?m)^[ \t]*SYNC_CHAVE[ \t]*=[ \t]*["'']?([^"''\r\n]+)')
if ($m.Success) {
  $chave = $m.Groups[1].Value.Trim()
} else {
  $bytes = New-Object byte[] 16
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  $chave = -join ($bytes | ForEach-Object { $_.ToString('x2') })
  $antes = if ($texto -and -not $texto.EndsWith("`n")) { "`r`n" } else { '' }
  [IO.File]::AppendAllText($EnvLocal, "$antes# Chave do botão /atualizar.html (no Supabase fica só o hash)`r`nSYNC_CHAVE=$chave`r`n")
  Write-Host 'SYNC_CHAVE gerada e guardada no .env.local.'
}
if ($chave.Length -lt 16) { throw 'A SYNC_CHAVE do .env.local tem de ter 16 caracteres ou mais.' }

# ── 3. Tarefa agendada ──
Stop-Servico
$utilizador = "$env:USERDOMAIN\$env:USERNAME"
# O node procura-se ao arrancar (e não aqui) para uma atualização do Node não partir a tarefa.
# Em ciclo: se o serviço cair, volta ao fim de 1 min e fecha a corrida que ficou a meio.
$acao = New-ScheduledTaskAction -Execute 'powershell.exe' -WorkingDirectory $Raiz `
  -Argument '-NoProfile -WindowStyle Hidden -Command "while ($true) { node scripts/servico-sync.mjs; Start-Sleep -Seconds 60 }"'
$gatilho = New-ScheduledTaskTrigger -AtLogOn -User $utilizador
# Sem limite de tempo: por defeito o Windows pára a tarefa ao fim de 3 dias.
$definicoes = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) `
  -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
$principal = New-ScheduledTaskPrincipal -UserId $utilizador -LogonType Interactive
Register-ScheduledTask -TaskName $Tarefa -Action $acao -Trigger $gatilho -Settings $definicoes `
  -Principal $principal -Force `
  -Description 'AD São Romão: sincronização FPF + zerozero a pedido do telemóvel e de 12 em 12 h.' | Out-Null
Start-ScheduledTask -TaskName $Tarefa

Write-Host "Serviço instalado para $Raiz. Arranca sempre que $env:USERNAME inicia sessão."
Start-Sleep -Seconds 8
Show-Estado
Write-Host ''
Write-Host 'Link do botão: abre-o no telemóvel e adiciona-o ao ecrã principal.'
Write-Host 'Leva a chave: passa-o para o telemóvel só por um meio teu (email para ti) e não o partilhes.'
Write-Host "  https://www.adsaoromao.pt/atualizar.html#chave=$chave"
