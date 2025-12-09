# G.O.D. Protocol Master Audit (PowerShell)
# Checks constitutional compliance and architectural purity

Write-Host "🔍 G.O.D. PROTOCOL MASTER AUDIT" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Output file
$REPORT = "audit-report.md"
"" | Out-File -FilePath $REPORT -Encoding utf8

Add-Content -Path $REPORT -Value "# G.O.D. PROTOCOL AUDIT REPORT"
Add-Content -Path $REPORT -Value "Generated: $(Get-Date)"
Add-Content -Path $REPORT -Value ""

# ============================================
# SECTION 1: CONSTITUTIONAL COMPLIANCE
# ============================================

Add-Content -Path $REPORT -Value "## SECTION 1: CONSTITUTIONAL COMPLIANCE"
Add-Content -Path $REPORT -Value ""

Write-Host "Checking constitutional compliance..." -ForegroundColor Yellow

# Check 1: K₄ Topology Enforcement
Add-Content -Path $REPORT -Value "### 1.1 K₄ Topology Enforcement"
Add-Content -Path $REPORT -Value ""

$k4Check = Select-String -Path "src\**\*.ts" -Pattern "TETRAHEDRON_SIZE.*=.*4" -ErrorAction SilentlyContinue
if ($k4Check) {
    Add-Content -Path $REPORT -Value "✅ PASS: K₄ size enforced (4 vertices)"
} else {
    Add-Content -Path $REPORT -Value "❌ FAIL: K₄ size not enforced"
}

Add-Content -Path $REPORT -Value ""

# Check 2: Encryption Requirement
Add-Content -Path $REPORT -Value "### 1.2 Encryption Requirement"
Add-Content -Path $REPORT -Value ""

$encryptCheck = Select-String -Path "src\**\*.ts" -Pattern "encrypt|decrypt|E2E" -ErrorAction SilentlyContinue
if ($encryptCheck) {
    Add-Content -Path $REPORT -Value "✅ PASS: Encryption code present"
} else {
    Add-Content -Path $REPORT -Value "❌ FAIL: No encryption implementation found"
}

Add-Content -Path $REPORT -Value ""

# Check 3: Quorum Threshold
Add-Content -Path $REPORT -Value "### 1.3 Quorum Threshold (3/4)"
Add-Content -Path $REPORT -Value ""

$quorumCheck = Select-String -Path "src\**\*.ts" -Pattern "QUORUM.*3|quorumThreshold.*3" -ErrorAction SilentlyContinue
if ($quorumCheck) {
    Add-Content -Path $REPORT -Value "✅ PASS: Quorum threshold set to 3"
} else {
    Add-Content -Path $REPORT -Value "❌ FAIL: Quorum threshold not set to 3"
}

Add-Content -Path $REPORT -Value ""

# Check 4: Physical Meeting Requirement
Add-Content -Path $REPORT -Value "### 1.4 Physical Meeting Requirement"
Add-Content -Path $REPORT -Value ""

$jitterbugCheck = Select-String -Path "src\**\*.ts*" -Pattern "Jitterbug|physicalMeeting" -ErrorAction SilentlyContinue
if ($jitterbugCheck) {
    Add-Content -Path $REPORT -Value "✅ PASS: Physical meeting code present"
} else {
    Add-Content -Path $REPORT -Value "⚠️  WARN: Physical meeting requirement not implemented"
}

Add-Content -Path $REPORT -Value ""

# Check 5: Exit Rights
Add-Content -Path $REPORT -Value "### 1.5 Exit Rights (Abdication)"
Add-Content -Path $REPORT -Value ""

$exitCheck = Select-String -Path "src\**\*.ts*" -Pattern "abdicate|exit" -ErrorAction SilentlyContinue
if ($exitCheck) {
    Add-Content -Path $REPORT -Value "✅ PASS: Exit mechanism present"
} else {
    Add-Content -Path $REPORT -Value "❌ FAIL: No exit/abdication mechanism found"
}

Add-Content -Path $REPORT -Value ""

# ============================================
# SECTION 2: ARCHITECTURE PURITY
# ============================================

Add-Content -Path $REPORT -Value "## SECTION 2: ARCHITECTURE PURITY"
Add-Content -Path $REPORT -Value ""

Write-Host "Checking architectural purity..." -ForegroundColor Yellow

# Check 6: No Central Server
Add-Content -Path $REPORT -Value "### 2.1 No Central Server"
Add-Content -Path $REPORT -Value ""

$apiCheck = Select-String -Path "src\**\*.ts*" -Pattern "fetch.*http.*api\." -ErrorAction SilentlyContinue | Where-Object { $_.Line -notmatch "anthropic|github|localhost" }
if ($apiCheck) {
    Add-Content -Path $REPORT -Value "❌ FAIL: External API calls found"
    $apiCheck | Select-Object -First 5 | ForEach-Object { Add-Content -Path $REPORT -Value $_.Line }
} else {
    Add-Content -Path $REPORT -Value "✅ PASS: No external server dependencies"
}

Add-Content -Path $REPORT -Value ""

# Check 7: P2P Implementation
Add-Content -Path $REPORT -Value "### 2.2 P2P Implementation"
Add-Content -Path $REPORT -Value ""

$p2pCheck = Select-String -Path "src\**\*.ts*" -Pattern "WebRTC|RTCPeerConnection|gossip" -ErrorAction SilentlyContinue
if ($p2pCheck) {
    Add-Content -Path $REPORT -Value "✅ PASS: P2P code present"
} else {
    Add-Content -Path $REPORT -Value "❌ FAIL: No P2P implementation found"
}

Add-Content -Path $REPORT -Value ""

# Check 8: Local-First Storage
Add-Content -Path $REPORT -Value "### 2.3 Local-First Storage"
Add-Content -Path $REPORT -Value ""

$storageCheck = Select-String -Path "src\**\*.ts*" -Pattern "localStorage|IndexedDB|localforage" -ErrorAction SilentlyContinue
if ($storageCheck) {
    Add-Content -Path $REPORT -Value "✅ PASS: Local storage implementation found"
} else {
    Add-Content -Path $REPORT -Value "⚠️  WARN: No local storage found"
}

Add-Content -Path $REPORT -Value ""

# Check 9: No Third-Party Analytics
Add-Content -Path $REPORT -Value "### 2.4 No Third-Party Analytics"
Add-Content -Path $REPORT -Value ""

$analyticsCheck = Select-String -Path "src\**\*.ts*" -Pattern "google-analytics|gtag|mixpanel|segment|amplitude" -ErrorAction SilentlyContinue
if ($analyticsCheck) {
    Add-Content -Path $REPORT -Value "❌ FAIL: Third-party analytics found"
    $analyticsCheck | Select-Object -First 3 | ForEach-Object { Add-Content -Path $REPORT -Value $_.Line }
} else {
    Add-Content -Path $REPORT -Value "✅ PASS: No third-party analytics"
}

Add-Content -Path $REPORT -Value ""

# ============================================
# SECTION 3: CODE QUALITY
# ============================================

Add-Content -Path $REPORT -Value "## SECTION 3: CODE QUALITY"
Add-Content -Path $REPORT -Value ""

Write-Host "Checking code quality..." -ForegroundColor Yellow

# Check 10: TypeScript Strict Mode
Add-Content -Path $REPORT -Value "### 3.1 TypeScript Strict Mode"
Add-Content -Path $REPORT -Value ""

if (Test-Path "tsconfig.json") {
    $strictCheck = Select-String -Path "tsconfig.json" -Pattern '"strict".*true' -ErrorAction SilentlyContinue
    if ($strictCheck) {
        Add-Content -Path $REPORT -Value "✅ PASS: TypeScript strict mode enabled"
    } else {
        Add-Content -Path $REPORT -Value "⚠️  WARN: TypeScript strict mode not enabled"
    }
}

Add-Content -Path $REPORT -Value ""

# Check 11: Console Logs
Add-Content -Path $REPORT -Value "### 3.3 Production Readiness"
Add-Content -Path $REPORT -Value ""

$consoleCount = (Select-String -Path "src\**\*.ts*" -Pattern "console\.log|console\.warn" -ErrorAction SilentlyContinue).Count
Add-Content -Path $REPORT -Value "🔍 Console statements found: $consoleCount"

if ($consoleCount -gt 20) {
    Add-Content -Path $REPORT -Value "⚠️  WARN: Many console statements ($consoleCount) - remove for production"
} else {
    Add-Content -Path $REPORT -Value "✅ PASS: Acceptable console statement count"
}

Add-Content -Path $REPORT -Value ""

# Check 12: TODO Comments
Add-Content -Path $REPORT -Value "### 3.4 TODO Comments"
Add-Content -Path $REPORT -Value ""

$todoCount = (Select-String -Path "src\**\*.ts*" -Pattern "TODO|FIXME|HACK" -ErrorAction SilentlyContinue).Count
Add-Content -Path $REPORT -Value "📝 TODO comments found: $todoCount"

if ($todoCount -gt 10) {
    Add-Content -Path $REPORT -Value "⚠️  WARN: Many TODOs ($todoCount) - address before launch"
    Add-Content -Path $REPORT -Value "Top TODOs:"
    Select-String -Path "src\**\*.ts*" -Pattern "TODO|FIXME" -ErrorAction SilentlyContinue | Select-Object -First 5 | ForEach-Object { Add-Content -Path $REPORT -Value $_.Line }
} else {
    Add-Content -Path $REPORT -Value "✅ PASS: Acceptable TODO count"
}

Add-Content -Path $REPORT -Value ""

# ============================================
# SECTION 4: FILE STRUCTURE
# ============================================

Add-Content -Path $REPORT -Value "## SECTION 4: FILE STRUCTURE"
Add-Content -Path $REPORT -Value ""

Write-Host "Checking file structure..." -ForegroundColor Yellow

# Check 13: Required Files
Add-Content -Path $REPORT -Value "### 4.1 Required Files"
Add-Content -Path $REPORT -Value ""

$requiredFiles = @(
    "src\app\page.tsx",
    "src\app\layout.tsx",
    "src\lib\types\core.ts",
    "src\lib\store\tetrahedronStore.ts",
    "src\components\canvas\SpatialTetrahedron.tsx"
)

foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Add-Content -Path $REPORT -Value "✅ $file"
    } else {
        Add-Content -Path $REPORT -Value "❌ MISSING: $file"
    }
}

Add-Content -Path $REPORT -Value ""

# ============================================
# SECTION 5: FEATURE COMPLETENESS
# ============================================

Add-Content -Path $REPORT -Value "## SECTION 5: FEATURE COMPLETENESS"
Add-Content -Path $REPORT -Value ""

Write-Host "Checking feature completeness..." -ForegroundColor Yellow

# Check 14: Core Features
Add-Content -Path $REPORT -Value "### 5.1 Core Features"
Add-Content -Path $REPORT -Value ""

$features = @{
    "Tetrahedron Visualization" = "SpatialTetrahedron"
    "Mission Control" = "dashboard"
    "Gossip Protocol" = "gossip"
    "Module System" = "ModulePage"
    "Onboarding" = "genesis"
}

foreach ($feature in $features.GetEnumerator()) {
    $check = Select-String -Path "src\**\*.ts*" -Pattern $feature.Value -ErrorAction SilentlyContinue
    if ($check) {
        Add-Content -Path $REPORT -Value "✅ $($feature.Key)"
    } else {
        Add-Content -Path $REPORT -Value "❌ MISSING: $($feature.Key)"
    }
}

Add-Content -Path $REPORT -Value ""

# Check 15: Widget Foundry
Add-Content -Path $REPORT -Value "### 5.2 Widget Foundry (Parts Bin)"
Add-Content -Path $REPORT -Value ""

if (Test-Path "src\app\workbench") {
    Add-Content -Path $REPORT -Value "✅ Workbench exists"
    $widgetCheck = Select-String -Path "src\app\workbench\**\*.ts*" -Pattern "widget|primitive" -ErrorAction SilentlyContinue
    if ($widgetCheck) {
        Add-Content -Path $REPORT -Value "✅ Widget/primitive code found"
    } else {
        Add-Content -Path $REPORT -Value "⚠️  WARN: Widget foundry not implemented"
    }
} else {
    Add-Content -Path $REPORT -Value "❌ MISSING: Workbench directory"
}

Add-Content -Path $REPORT -Value ""

# ============================================
# SECTION 6: BLOAT DETECTION
# ============================================

Add-Content -Path $REPORT -Value "## SECTION 6: BLOAT DETECTION"
Add-Content -Path $REPORT -Value ""

Write-Host "Detecting unnecessary complexity..." -ForegroundColor Yellow

# Check 16: Component Count
Add-Content -Path $REPORT -Value "### 6.1 Component Analysis"
Add-Content -Path $REPORT -Value ""

if (Test-Path "src\components") {
    $componentCount = (Get-ChildItem -Path "src\components" -Recurse -Include "*.tsx","*.jsx" -ErrorAction SilentlyContinue).Count
    Add-Content -Path $REPORT -Value "📊 Total components: $componentCount"
    
    if ($componentCount -gt 50) {
        Add-Content -Path $REPORT -Value "⚠️  WARN: High component count - consider consolidation"
    } else {
        Add-Content -Path $REPORT -Value "✅ PASS: Reasonable component count"
    }
}

Add-Content -Path $REPORT -Value ""

# Check 17: Route Count
Add-Content -Path $REPORT -Value "### 6.2 Route Analysis"
Add-Content -Path $REPORT -Value ""

if (Test-Path "src\app") {
    $routeCount = (Get-ChildItem -Path "src\app" -Recurse -Filter "page.tsx" -ErrorAction SilentlyContinue).Count
    Add-Content -Path $REPORT -Value "🗺️  Total routes: $routeCount"
    
    if ($routeCount -gt 20) {
        Add-Content -Path $REPORT -Value "⚠️  WARN: Many routes - ensure all are necessary"
    } else {
        Add-Content -Path $REPORT -Value "✅ PASS: Reasonable route count"
    }
}

Add-Content -Path $REPORT -Value ""

# ============================================
# SECTION 7: WHAT'S MISSING
# ============================================

Add-Content -Path $REPORT -Value "## SECTION 7: MISSING IMPLEMENTATIONS"
Add-Content -Path $REPORT -Value ""

Write-Host "Checking for missing features..." -ForegroundColor Yellow

Add-Content -Path $REPORT -Value "### 7.1 Critical Missing Features"
Add-Content -Path $REPORT -Value ""

$missingFeatures = @{
    "Widget Foundry Implementation" = "WidgetFoundry"
    "Logic Wire Implementation" = "LogicWire"
    "Beacon Mode" = "BeaconMode"
    "Memorial Protocol" = "MemorialProtocol"
    "Sensory Sync" = "SensorySync"
}

foreach ($feature in $missingFeatures.GetEnumerator()) {
    $check = Select-String -Path "src\**\*.ts*" -Pattern $feature.Value -ErrorAction SilentlyContinue
    if ($check) {
        Add-Content -Path $REPORT -Value "✅ FOUND: $($feature.Key)"
    } else {
        Add-Content -Path $REPORT -Value "❌ MISSING: $($feature.Key)"
    }
}

Add-Content -Path $REPORT -Value ""

# ============================================
# SECTION 8: FINAL SCORE
# ============================================

Add-Content -Path $REPORT -Value "## SECTION 8: CONSTITUTIONAL SCORE"
Add-Content -Path $REPORT -Value ""

$reportContent = Get-Content $REPORT -Raw
$passed = 0
if ($reportContent -match "✅.*PASS") { $passed++ }
if ($reportContent -match "✅.*Encryption") { $passed++ }
if ($reportContent -match "✅.*Quorum") { $passed++ }
if ($reportContent -match "✅.*No external server") { $passed++ }
if ($reportContent -match "✅.*P2P") { $passed++ }
if ($reportContent -match "✅.*Local storage") { $passed++ }
if ($reportContent -match "✅.*No third-party") { $passed++ }

$score = [math]::Round(($passed / 22) * 100)

Add-Content -Path $REPORT -Value "### Overall Constitutional Compliance Score"
Add-Content -Path $REPORT -Value ""
Add-Content -Path $REPORT -Value "**Score: $score%**"
Add-Content -Path $REPORT -Value ""

if ($score -ge 90) {
    Add-Content -Path $REPORT -Value "🏆 EXCELLENT: Architecture is solid and constitutional"
} elseif ($score -ge 70) {
    Add-Content -Path $REPORT -Value "✅ GOOD: Minor issues to address"
} elseif ($score -ge 50) {
    Add-Content -Path $REPORT -Value "⚠️  ACCEPTABLE: Several issues need attention"
} else {
    Add-Content -Path $REPORT -Value "❌ NEEDS WORK: Major constitutional violations"
}

Add-Content -Path $REPORT -Value ""

# ============================================
# SECTION 9: ACTION ITEMS
# ============================================

Add-Content -Path $REPORT -Value "## SECTION 9: ACTION ITEMS"
Add-Content -Path $REPORT -Value ""

Add-Content -Path $REPORT -Value "### Priority 1: Critical (Do Now)"
Add-Content -Path $REPORT -Value ""

$failures = Select-String -Path $REPORT -Pattern "❌ FAIL|❌ MISSING" | Select-Object -First 10
if ($failures) {
    $failures | ForEach-Object { Add-Content -Path $REPORT -Value $_.Line }
} else {
    Add-Content -Path $REPORT -Value "No critical issues found"
}

Add-Content -Path $REPORT -Value ""
Add-Content -Path $REPORT -Value "### Priority 2: Important (Do Soon)"
Add-Content -Path $REPORT -Value ""

$warnings = Select-String -Path $REPORT -Pattern "⚠️" | Select-Object -First 10
if ($warnings) {
    $warnings | ForEach-Object { Add-Content -Path $REPORT -Value $_.Line }
} else {
    Add-Content -Path $REPORT -Value "No warnings found"
}

Add-Content -Path $REPORT -Value ""

# ============================================
# END OF AUDIT
# ============================================

Add-Content -Path $REPORT -Value "---"
Add-Content -Path $REPORT -Value ""
Add-Content -Path $REPORT -Value "**Audit Complete: $(Get-Date)**"
Add-Content -Path $REPORT -Value ""
Add-Content -Path $REPORT -Value "Review this report and address all ❌ FAIL items before deployment."

# Print summary to console
Write-Host ""
Write-Host "✅ Audit complete!" -ForegroundColor Green
Write-Host "📄 Report saved to: $REPORT" -ForegroundColor Cyan
Write-Host "🎯 Constitutional Score: $score%" -ForegroundColor Yellow
Write-Host ""
Write-Host "Review the report and address all failures." -ForegroundColor Yellow

