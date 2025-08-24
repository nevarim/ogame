# Script PowerShell per eseguire i file SQL in sequenza

# Verifica se mysql.exe è disponibile nel PATH di sistema
function Get-MysqlPath {
    $mysqlCmd = Get-Command mysql -ErrorAction SilentlyContinue
    if ($mysqlCmd) {
        return $mysqlCmd.Source
    }
    
    # Percorsi comuni di installazione di MySQL
    $possiblePaths = @(
        "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe",
        "C:\Program Files\MySQL\MySQL Server 5.7\bin\mysql.exe",
        "C:\xampp\mysql\bin\mysql.exe"
    )
    
    foreach ($path in $possiblePaths) {
        if (Test-Path $path) {
            return $path
        }
    }
    
    throw "MySQL non trovato. Assicurati che sia installato e nel PATH di sistema."
}

# Configurazione del database
$mysqlPath = Get-MysqlPath
$dbHost = "localhost"
$user = "root"
$password = ""
$database = "waynar"

# Ottieni il percorso dello script corrente
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path

# Array dei file SQL da eseguire in ordine (percorsi relativi allo script)
$sqlFiles = @(
    (Join-Path -Path $scriptPath -ChildPath "..\src\server\config\data\playertable.sql"),
    (Join-Path -Path $scriptPath -ChildPath "..\src\server\config\data\configtable.sql"),
    (Join-Path -Path $scriptPath -ChildPath "..\src\server\config\data\playertables.sql")
)

# Funzione per eseguire un file SQL
function Execute-SqlFile {
    param(
        [string]$filePath
    )
    
    # Verifica se il file esiste
    if (-not (Test-Path $filePath)) {
        Write-Host "File non trovato: $filePath" -ForegroundColor Red
        return $false
    }

    Write-Host "Esecuzione del file: $filePath" -ForegroundColor Yellow
    
    try {
        # Prepara i parametri di connessione
        $mysqlParams = @("-h", "$dbHost", "-u", "$user")
        if ($password) {
            $mysqlParams += "-p$password"
        }
        $mysqlParams += $database

        # Verifica la connessione al database prima di eseguire lo script
        $testConnection = & $mysqlPath @mysqlParams -e "SELECT 1;" 2>&1
        if ($LASTEXITCODE -ne 0) {
            Write-Host "Errore di connessione al database:" -ForegroundColor Red
            Write-Host $testConnection -ForegroundColor Red
            return $false
        }

        # Esegui lo script SQL
        $output = Get-Content $filePath | & $mysqlPath @mysqlParams 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "File eseguito con successo: $filePath" -ForegroundColor Green
            return $true
        } else {
            Write-Host "Errore nell'esecuzione del file: $filePath" -ForegroundColor Red
            Write-Host $output -ForegroundColor Red
            return $false
        }
    } catch {
        Write-Host "Errore nell'esecuzione del file: $filePath" -ForegroundColor Red
        Write-Host $_.Exception.Message -ForegroundColor Red
        return $false
    }
}

# Esegui i file SQL in sequenza
foreach ($file in $sqlFiles) {
    $success = Execute-SqlFile -filePath $file
    if (-not $success) {
        Write-Host "Interruzione dell'esecuzione a causa di un errore" -ForegroundColor Red
        exit 1
    }
}

Write-Host "Tutti i file SQL sono stati eseguiti con successo!" -ForegroundColor Green